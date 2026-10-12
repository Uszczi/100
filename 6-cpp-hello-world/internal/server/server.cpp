#include "server.hpp"

#include <cerrno>
#include <cstring>
#include <istream>
#include <stdexcept>
#include <string>
#include <system_error>

#include <arpa/inet.h>
#include <netinet/in.h>
#include <sys/socket.h>
#include <unistd.h>

#include "../net/socket_stream_buf.hpp"
#include "../request/request.hpp"

namespace server {
namespace {

int createListener(int port) {
  const int fd = socket(AF_INET, SOCK_STREAM, 0);
  if (fd == -1) {
    throw std::system_error(errno, std::generic_category(), "socket");
  }

  int reuse_address = 1;
  setsockopt(fd, SOL_SOCKET, SO_REUSEADDR, &reuse_address,
             sizeof(reuse_address));

  sockaddr_in address{};
  address.sin_family = AF_INET;
  address.sin_addr.s_addr = htonl(INADDR_ANY);
  address.sin_port = htons(static_cast<uint16_t>(port));

  if (bind(fd, reinterpret_cast<sockaddr *>(&address), sizeof(address)) == -1) {
    const int error = errno;
    close(fd);
    throw std::system_error(error, std::generic_category(), "bind");
  }

  if (listen(fd, SOMAXCONN) == -1) {
    const int error = errno;
    close(fd);
    throw std::system_error(error, std::generic_category(), "listen");
  }

  return fd;
}

} // namespace

Server::Server(int port) : listener_fd_(createListener(port)) {}

Server *Server::Serve(int port) {
  Server *instance = new Server(port);
  try {
    instance->listener_thread_ = std::thread(&Server::listen, instance);
  } catch (...) {
    delete instance;
    throw;
  }
  return instance;
}

Server::~Server() { Close(); }

void Server::Close() {
  if (closed_.exchange(true)) {
    return;
  }

  // Wake accept() so the listener thread can finish before the socket closes.
  shutdown(listener_fd_, SHUT_RDWR);
  if (listener_thread_.joinable()) {
    listener_thread_.join();
  }
  close(listener_fd_);
  listener_fd_ = -1;

  for (auto &handler : handlers_) {
    if (handler.joinable()) {
      handler.join();
    }
  }
}

void Server::listen() {
  while (!closed_) {
    const int connection_fd = accept(listener_fd_, nullptr, nullptr);
    if (connection_fd == -1) {
      if (!closed_) {
        // A transient accept error should not stop the server.
        continue;
      }
      break;
    }

    handlers_.emplace_back(&Server::handle, this, connection_fd);
  }
}

void Server::handle(int connection_fd) {
  try {
    net::SocketStreamBuf socket_buffer(connection_fd);
    std::istream input(&socket_buffer);
    const request::Request parsed_request = request::requestFromStream(input);
    (void)parsed_request;
  } catch (const std::exception &) {
    // The request parser rejects incomplete or malformed requests.
    close(connection_fd);
    return;
  }

  static constexpr char response[] = "HTTP/1.1 200 OK\r\n"
                                     "Content-Type: text/plain\r\n"
                                     "Content-Length: 13\r\n"
                                     "\r\n"
                                     "Hello World!\n";

  std::size_t sent = 0;
  constexpr std::size_t response_size = sizeof(response) - 1;
  while (sent < response_size) {
    const ssize_t count = send(connection_fd, response + sent,
                               response_size - sent, MSG_NOSIGNAL);
    if (count <= 0) {
      break;
    }
    sent += static_cast<std::size_t>(count);
  }

  close(connection_fd);
}

} // namespace server

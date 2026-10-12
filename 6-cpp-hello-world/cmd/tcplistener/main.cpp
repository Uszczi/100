#include <arpa/inet.h>
#include <cstdio>
#include <iostream>
#include <netinet/in.h>
#include <sys/socket.h>
#include <unistd.h>

#include "../../internal/net/socket_stream_buf.hpp"
#include "../../internal/request/request.hpp"

int main() {
  int server_fd = socket(AF_INET, SOCK_STREAM, 0);
  if (server_fd == -1) {
    perror("socket");
    return 1;
  }

  sockaddr_in address{};
  address.sin_family = AF_INET;
  address.sin_addr.s_addr = INADDR_ANY;
  address.sin_port = htons(42069);

  if (bind(server_fd, reinterpret_cast<sockaddr *>(&address),
           sizeof(address)) == -1) {
    perror("bind");
    close(server_fd);
    return 1;
  }

  if (listen(server_fd, 10) == -1) {
    perror("listen");
    close(server_fd);
    return 1;
  }

  std::cout << "Listeing on port 42069\n";

  while (true) {
    int client_fd = accept(server_fd, nullptr, nullptr);

    if (client_fd == -1) {
      perror("accept");
      continue;
    }

    net::SocketStreamBuf socketBuffer(client_fd);
    std::istream input(&socketBuffer);
    auto parsed = request::requestFromStream(input);
    std::cout << "Request:: \n";
    std::cout << parsed.requestLine.method << "\n";
    std::cout << parsed.requestLine.requestTarget << "\n";
    for (const auto &[key, value] : parsed.headers_.entries()) {
      std::cout << key << ": " << value << '\n';
    };
    std::cout << "Body: " << parsed.body << '\n';
    close(client_fd);
    std::cout << "Connection closed.\n";
  }

  return 0;
}

#include "../../internal/server/server.hpp"

#include <csignal>
#include <iostream>
#include <pthread.h>
#include <system_error>

int main() {
  constexpr int port = 42069;

  // Block termination signals so sigwait() can handle them safely.
  sigset_t signals;
  sigemptyset(&signals);
  sigaddset(&signals, SIGINT);
  sigaddset(&signals, SIGTERM);
  const int mask_error = pthread_sigmask(SIG_BLOCK, &signals, nullptr);
  if (mask_error != 0) {
    std::cerr << "Error configuring signal handling: "
              << std::system_error(mask_error, std::generic_category()).what()
              << '\n';
    return 1;
  }

  server::Server *http_server = nullptr;
  try {
    http_server = server::Server::Serve(port);
  } catch (const std::exception &error) {
    std::cerr << "Error starting server: " << error.what() << '\n';
    return 1;
  }

  std::cout << "Server started on port " << port << std::endl;

  int received_signal = 0;
  const int wait_error = sigwait(&signals, &received_signal);
  http_server->Close();
  delete http_server;

  if (wait_error != 0) {
    std::cerr << "Error waiting for shutdown signal: "
              << std::system_error(wait_error, std::generic_category()).what()
              << '\n';
    return 1;
  }

  std::cout << "Server gracefully stopped" << std::endl;
  return 0;
}

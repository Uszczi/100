#pragma once

#include <atomic>
#include <thread>
#include <vector>

namespace server {

class Server {
public:
  Server(const Server &) = delete;
  Server &operator=(const Server &) = delete;
  ~Server();

  static Server *Serve(int port);
  void Close();

private:
  explicit Server(int port);

  void listen();
  void handle(int connection_fd);

  int listener_fd_ = -1;
  std::atomic<bool> closed_{false};
  std::thread listener_thread_;
  std::vector<std::thread> handlers_;
};

} // namespace server

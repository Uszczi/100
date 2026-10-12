#pragma once

#include <streambuf>

#include <sys/socket.h>
#include <sys/types.h>

namespace net {

class SocketStreamBuf : public std::streambuf {
public:
  explicit SocketStreamBuf(int fd) : fd_(fd) {
    setg(buffer_, buffer_, buffer_);
  }

protected:
  int_type underflow() override {
    if (gptr() == egptr()) {
      const ssize_t count = recv(fd_, buffer_, sizeof(buffer_), 0);
      if (count <= 0) {
        return traits_type::eof();
      }
      setg(buffer_, buffer_, buffer_ + count);
    }

    return traits_type::to_int_type(*gptr());
  }

private:
  int fd_;
  char buffer_[4096];
};

} // namespace net

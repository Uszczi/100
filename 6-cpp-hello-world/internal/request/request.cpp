#include "request.hpp"
#include <cstddef>
#include <sstream>
#include <stdexcept>

namespace request {
Request requestFromStream(std::istream &stream) {
  Request parsed{};
  std::string pending;
  char chunk[8];

  while (parsed.state != ParseState::done) {
    const std::size_t consumed = parsed.parse(std::string_view(pending));
    if (consumed > 0) {
      pending.erase(0, consumed);
      continue;
    }

    stream.read(chunk, sizeof(chunk));
    const std::streamsize count = stream.gcount();

    if (count == 0) {
      throw std::runtime_error("Incomplete request line.");
    }

    pending.append(chunk, static_cast<std::size_t>(count));
  }

  return parsed;
}

std::size_t Request::parse(std::string_view data) {
  if (state == ParseState::done) {
    return 0;
  }

  if (state == ParseState::initialized) {
    const auto result = parseRequestLine(data);
    if (result > 0) {
      state = ParseState::headers;
    }
    return result;
  }

  if (state == ParseState::headers) {
    const auto result = headers_.parse(data);

    if (result.done) {
      state = ParseState::done;

      const auto maybeContentLength = headers_.get("content-length");
      if (maybeContentLength.has_value()) {
        const int contentLength = std::stoi(*maybeContentLength);
        if (contentLength > 0) {
          bodyLength = contentLength;
          state = ParseState::body;
        }
      }
    }
    return result.consumed;
  }

  if (state == ParseState::body) {
    const std::size_t remaining = bodyLength - body.size();
    const std::size_t consumed = std::min(data.size(), remaining);

    if (consumed > 0) {
      body.append(data.data(), consumed);
    }

    if (body.size() == bodyLength) {
      state = ParseState::done;
    }

    return consumed;
  }

  throw std::runtime_error("Shouldn't be here.");
}

std::size_t Request::parseRequestLine(std::string_view data) {
  const auto lineEnd = data.find("\r\n");
  if (lineEnd == std::string_view::npos) {
    return 0;
  }

  const std::string line(data.substr(0, lineEnd));
  std::istringstream parts(line);

  std::string method;
  {
  }
  std::string requestTarget;
  std::string httpVersion;

  if (!(parts >> method >> requestTarget >> httpVersion)) {
    throw std::runtime_error("Request line must have three parts.");
  }

  std::string extra;
  if (parts >> extra) {
    throw std::runtime_error("Request line has too many parts.");
  }

  if (httpVersion != "HTTP/1.1") {
    throw std::runtime_error("Only HTTP/1.1 version is supported.");
  }

  requestLine.method = method;
  requestLine.requestTarget = requestTarget;
  requestLine.httpVersion = "1.1";

  return lineEnd + 2;
}
} // namespace request

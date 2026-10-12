#pragma once

#include <cstddef>
#include <istream>
#include <string>
#include <string_view>

#include "../headers/headers.hpp"

namespace request {
enum class ParseState { initialized, headers, body, done };

struct RequestLine {
  std::string method;
  std::string requestTarget;
  std::string httpVersion;
};

struct Request {
  RequestLine requestLine;
  headers::Headers headers_;
  std::string body;
  std::size_t bodyLength;
  ParseState state{ParseState::initialized};

  std::size_t parse(std::string_view data);
  std::size_t parseRequestLine(std::string_view data);
};

Request requestFromStream(std::istream &stream);
} // namespace request

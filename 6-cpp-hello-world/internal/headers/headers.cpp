#include "headers.hpp"
#include <algorithm>
#include <cctype>
#include <stdexcept>
#include <string>
#include <string_view>

namespace headers {

namespace {
bool isFieldChar(char ch) {
  const bool letter = ((ch >= 'a' && ch <= 'z') || (ch >= 'A' && ch <= 'Z'));
  const bool digit = (ch >= '0' && ch <= '9');
  constexpr std::string_view special = "!#$%&'*+-.^_`|~";
  return letter || digit || special.find(ch) != std::string_view::npos;
}
} // namespace

std::string Headers::normalizeKey(std::string key) {
  std::transform(key.begin(), key.end(), key.begin(),
                 [](unsigned char c) {
                   return static_cast<char>(std::tolower(c));
                 });
  return key;
}

void Headers::set(std::string key, std::string value) {
  const auto [it, inserted] = values_.emplace(normalizeKey(key), value);

  if (!inserted) {
    it->second += ", ";
    it->second += value;
  }
}

std::optional<std::string> Headers::get(std::string key) const {
  const auto it = values_.find(normalizeKey(key));
  if (it == values_.end()) {
    return std::nullopt;
  }
  return it->second;
}

ParseResult Headers::parse(std::string_view data) {
  const auto endIndex = data.find("\r\n");
  if (endIndex == std::string_view::npos) {
    return {0, false};
  }
  if (endIndex == 0) {
    return {2, true};
  }

  const auto fieldLine = data.substr(0, endIndex);

  const auto colonIndex = fieldLine.find(':');
  if (colonIndex == 0 || colonIndex == std::string_view::npos) {
    throw std::runtime_error("Invalid header.");
  }

  const std::string_view key = fieldLine.substr(0, colonIndex);
  const std::string_view valueRaw = fieldLine.substr(colonIndex + 1);
  std::string_view value{};

  for (char ch : key) {
    if (!isFieldChar(ch)) {
      throw std::runtime_error("Invalid character in header.");
    }
  }

  const auto first = valueRaw.find_first_not_of(" \t");
  if (first != std::string_view::npos) {
    const auto last = valueRaw.find_last_not_of(" \t");
    value = valueRaw.substr(first, last - first + 1);
  }

  set(std::string(key), std::string(value));

  return {endIndex + 2, false};
}

} // namespace headers

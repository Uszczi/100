#pragma once

#include <cstddef>
#include <optional>
#include <string>
#include <string_view>
#include <unordered_map>

namespace headers {

struct ParseResult {
  std::size_t consumed{};
  bool done{};
};

class Headers {
  public:
    ParseResult parse(std::string_view data);
    void set(std::string key, std::string value);
    std::optional<std::string> get(std::string key) const;
    const std::unordered_map<std::string, std::string>& entries() const {
        return values_;
    }

  private:
    static std::string normalizeKey(std::string key);
    std::unordered_map<std::string, std::string> values_;
};

} // namespace headers

#include <catch2/catch_test_macros.hpp>
#include <sstream>
#include <string>
#include <stdexcept>

#include "request.hpp"

TEST_CASE("Good GET request line") {
  std::istringstream input("GET / HTTP/1.1\r\n"
                           "Host: localhost:42069\r\n"
                           "User-Agent: curl/7.81.0\r\n"
                           "Accept: */*\r\n"
                           "\r\n");

  auto parsed = request::requestFromStream(input);

  CHECK(parsed.requestLine.method == "GET");
  CHECK(parsed.requestLine.requestTarget == "/");
  CHECK(parsed.requestLine.httpVersion == "1.1");

  input = std::istringstream("GET /hello HTTP/1.1\r\n"
                             "Host: localhost:42069\r\n"
                             "User-Agent: curl/7.81.0\r\n"
                             "Accept: */*\r\n"
                             "\r\n");

  parsed = request::requestFromStream(input);

  CHECK(parsed.requestLine.method == "GET");
  CHECK(parsed.requestLine.requestTarget == "/hello");
  CHECK(parsed.requestLine.httpVersion == "1.1");
}

TEST_CASE("Parses body using Content-Length") {
  const std::string body = R"({"flavor":"dark mode"})";

  std::string wireRequest = "POST /coffee HTTP/1.1\r\n"
                            "Host: localhost:42069\r\n"
                            "Content-Length: 22\r\n\r\n";
  wireRequest += body;

  std::istringstream input(wireRequest);
  const auto parsed = request::requestFromStream(input);

  CHECK(parsed.body == body);
}

TEST_CASE("Rejects body shorter than Content-Length") {
    const std::string body = R"({"flavor":"dark mode"})";

    std::string wireRequest = "POST /coffee HTTP/1.1\r\n"
                              "Host: localhost:42069\r\n"
                              "Content-Length: 2200\r\n\r\n";
    wireRequest += body;

    std::istringstream input(wireRequest);

    CHECK_THROWS_AS(
        request::requestFromStream(input),
        std::runtime_error
    );
}

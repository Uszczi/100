#include <catch2/catch_test_macros.hpp>
#include <string_view>

#include "headers.hpp"

TEST_CASE("Valid two headers with existing headers") {
    headers::Headers parsedHeaders;
    parsedHeaders.set("Existing", "keep");

    std::string_view data =
        "Host: localhost:42069\r\n"
        "User-Agent: test\r\n"
        "\r\n";

    const auto first = parsedHeaders.parse(data);
    REQUIRE(first.consumed == 23);
    CHECK_FALSE(first.done);
    data.remove_prefix(first.consumed);

    const auto second = parsedHeaders.parse(data);
    REQUIRE(second.consumed == 18);
    CHECK_FALSE(second.done);
    data.remove_prefix(second.consumed);

    const auto ending = parsedHeaders.parse(data);
    CHECK(ending.consumed == 2);
    CHECK(ending.done);

    const auto host = parsedHeaders.get("hOsT");
    REQUIRE(host.has_value());
    CHECK(*host == "localhost:42069");

    const auto userAgent = parsedHeaders.get("user-agent");
    REQUIRE(userAgent.has_value());
    CHECK(*userAgent == "test");

    const auto existing = parsedHeaders.get("EXISTING");
    REQUIRE(existing.has_value());
    CHECK(*existing == "keep");
}

TEST_CASE("Repeated header values are joined") {
    headers::Headers parsedHeaders;
    std::string_view data =
        "X-Tag: first\r\n"
        "X-Tag: second\r\n"
        "\r\n";

    const auto first = parsedHeaders.parse(data);
    REQUIRE(first.consumed == 14);
    data.remove_prefix(first.consumed);

    const auto second = parsedHeaders.parse(data);
    REQUIRE(second.consumed == 15);

    const auto tag = parsedHeaders.get("x-tag");
    REQUIRE(tag.has_value());
    CHECK(*tag == "first, second");
}

cmake_minimum_required(VERSION 3.16)
project(http_project LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

add_executable(tcplistener
    cmd/tcplistener/main.cpp
    internal/request/request.cpp
    internal/headers/headers.cpp
)

add_executable(httpserver
    cmd/httpserver/main.cpp
    internal/server/server.cpp
    internal/request/request.cpp
    internal/headers/headers.cpp
)
target_link_libraries(httpserver PRIVATE pthread)

include(CTest)

if(BUILD_TESTING)
    include(FetchContent)

    FetchContent_Declare(
        Catch2
        GIT_REPOSITORY https://github.com/catchorg/Catch2.git
        GIT_TAG v3.8.1
    )
    FetchContent_MakeAvailable(Catch2)

    add_executable(request_tests
        internal/request/request_test.cpp
        internal/request/request.cpp
        internal/headers/headers.cpp
    )
    target_link_libraries(request_tests PRIVATE Catch2::Catch2WithMain)

    add_test(NAME request_tests COMMAND request_tests)

    add_executable(headers_tests
        internal/headers/headers_test.cpp
        internal/headers/headers.cpp
    )

    target_link_libraries(headers_tests PRIVATE Catch2::Catch2WithMain)

    add_test(NAME headers_tests COMMAND headers_tests)

endif()

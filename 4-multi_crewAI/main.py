from crewai import LLM


def main():
    llm = LLM(model="ollama/qwen2:7b", base_url="http://localhost:11434")
    response = llm.call("Hello, how are you?")
    print(response)


if __name__ == "__main__":
    main()

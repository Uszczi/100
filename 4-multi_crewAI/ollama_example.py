from crewai import LLM, Agent, Crew, Task

# LiteLLM pod spodem -> prefiks "ollama/" + adres lokalnego serwera
llm = LLM(
    model="ollama/llama3.1",
    base_url="http://localhost:11434",
    temperature=0.7,
)

researcher = Agent(
    role="Badacz",
    goal="Zbierz kluczowe fakty na temat: {temat}",
    backstory="Analityk, który pisze zwięźle i konkretnie.",
    llm=llm,
    verbose=True,
)

task = Task(
    description="Opisz w 5 punktach najważniejsze fakty o: {temat}",
    expected_output="Lista 5 punktów po polsku.",
    agent=researcher,
)

crew = Crew(agents=[researcher], tasks=[task], verbose=True)

if __name__ == "__main__":
    print(crew.kickoff(inputs={"temat": "lokalne modele LLM"}))

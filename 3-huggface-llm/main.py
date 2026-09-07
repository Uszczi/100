from transformers import pipeline
from transformers import GenerationConfig

# classifier = pipeline("sentiment-analysis")
# print(classifier("I've been waiting for a HuggingFace course my whole life."))
#
# classifier = pipeline("zero-shot-classification", "distilbert/distilbert-base-uncased-finetuned-sst-2-english")
# print(classifier(
#     "This is a course about the Transformers library",
#     candidate_labels=["education", "politics", "business"],
# ))


# generator = pipeline("text-generation", model="HuggingFaceTB/SmolLM2-360M")
# gen_config = GenerationConfig(
#     max_new_tokens=30,
#     num_return_sequences=1,
#     pad_token_id=generator.tokenizer.eos_token_id  # Clears the pad_token warning as well
# )
# print(generator(
#     text_inputs="In this course, we will teach you how to",
#     generation_config=gen_config
# ))

unmasker = pipeline("fill-mask")
print(unmasker("This course will teach you all about <mask> models.", top_k=2))

import os

from .. import env  # noqa: F401


def get_llm(use_case: str = "chat", max_tokens: int = 2000, temperature: float = 0.3):
    aws_key = os.getenv("AWS_ACCESS_KEY_ID", "")
    region = os.getenv("AWS_DEFAULT_REGION", "us-west-2")
    groq_key = os.getenv("GROQ_API_KEY", "")

    model = (
        os.getenv("BEDROCK_ASSESSMENT_MODEL", "qwen.qwen3-235b-a22b-2507-v1:0")
        if use_case == "assessment"
        else os.getenv("BEDROCK_CHAT_MODEL", "qwen.qwen3-32b-v1:0")
    )

    if aws_key and aws_key not in ("", "your_key"):
        try:
            from langchain_aws import ChatBedrockConverse

            llm = ChatBedrockConverse(
                model=model,
                region_name=region,
                max_tokens=max_tokens,
                temperature=temperature,
            )
            provider = f"aws-bedrock/{model}"
            print(f"LLM [{use_case}]: {provider}")
            return llm, provider
        except Exception as e:
            print(f"Bedrock failed: {e}, trying Groq")

    if groq_key and groq_key not in ("", "your_key"):
        from langchain_groq import ChatGroq

        gmodel = os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile")
        print(f"LLM [{use_case}]: groq/{gmodel}")
        return (
            ChatGroq(
                model=gmodel,
                groq_api_key=groq_key,
                max_tokens=max_tokens,
                temperature=temperature,
            ),
            f"groq/{gmodel}",
        )

    print(f"No LLM for [{use_case}] — using fallback")
    return None, "none"

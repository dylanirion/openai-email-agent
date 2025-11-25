import faiss
from openai import OpenAI
import numpy as np
from typing import List, Tuple, TypedDict, Optional
import os
import json

with open(os.environ["LAMBDA_TASK_ROOT"] + "/kb.json") as f:
    data = json.load(f)

openai = OpenAI(api_key=os.environ.get("OPENAI_API_KEY"))


def get_embedding(input: str) -> np.ndarray:
    response = openai.embeddings.create(
        input=input,
        model="text-embedding-3-large",
    )
    return np.array([response.data[0].embedding], dtype=np.float32)


def create_index():
    text = [item[0] for item in data]
    embeddings = np.array([item[1] for item in data], dtype=np.float32)
    dimension = embeddings.shape[1]  # Should be 3072

    index = faiss.IndexFlatIP(dimension)
    faiss.normalize_L2(x=embeddings)
    index.add(embeddings)
    return index, text


def rank_results(
    texts: List[str],
    lims: np.ndarray,
    dist: np.ndarray,
    indices: np.ndarray,
    query_idx: int = 0,
) -> List[Tuple[str, float]]:
    start_idx = lims[query_idx]
    end_idx = lims[query_idx + 1]

    query_similarities = dist[start_idx:end_idx]
    query_indices = indices[start_idx:end_idx]

    results = [
        (texts[idx], similarity)
        for idx, similarity in zip(query_indices, query_similarities)
    ]

    results.sort(key=lambda x: x[1], reverse=True)

    return results


class Options(TypedDict):
    num_results: int
    domain_filter: Optional[str]
    sort_by: Optional[str]


class Args(TypedDict):
    query: str
    options: Options


class Event(TypedDict):
    args: Args


def lambda_handler(event: Event, context):

    query_vector = get_embedding(event["args"]["query"])
    num_results = (
        1
        if event["args"]["options"]["num_results"] is None
        else event["args"]["options"]["num_results"]
    )

    index, text = create_index()
    faiss.normalize_L2(x=query_vector)

    lims, dist, indices = index.range_search(x=query_vector, thresh=0.25)

    ranked_results = rank_results(text, lims, dist, indices)
    return [item[0] for item in ranked_results[0:num_results]]

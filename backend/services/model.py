"""Load and cache the trained heart model from the project root."""
import pickle
from functools import lru_cache
from pathlib import Path

@lru_cache(maxsize=1)
def get_model():
    model_path = Path(__file__).resolve().parents[2] / 'heart_model.pkl'
    with model_path.open('rb') as file:
        return pickle.load(file)


from dataclasses import dataclass, field
from typing import List, Optional
from datetime import datetime

@dataclass
class NodeOutput:
    node_name:        str
    node_icon:        str
    node_description: str
    insights:         List[str]
    risk_indicators:  List[str]
    positive_signals: List[str]
    confidence:       float
    risk_score:       float
    data_type:        str  # "structured" or "unstructured"
    metadata:         dict = field(default_factory=dict)
    raw_text_for_llm: Optional[str] = None
    processed_at:     str  = field(default_factory=lambda: datetime.now().isoformat())
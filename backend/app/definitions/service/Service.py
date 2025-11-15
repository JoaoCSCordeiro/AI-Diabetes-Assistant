from abc import ABC, abstractmethod
from typing import Dict, List, Tuple
import re
import unicodedata
from ..model.Model import Definition

class DefinitionRepository(ABC):
    @abstractmethod
    def get_all(self) -> List[Definition]:
        pass

class DefinitionService:
    def __init__(self, repository: DefinitionRepository):
        self.repository = repository

    def get_all_definitions(self) -> List[Definition]:
        return self.repository.get_all()


class DefinitionChatService:
   
 

    def __init__(self) -> None:
        # Each topic: (aliases/synonyms, definition, relevance, safety, related)
        self.topics: Dict[str, Dict[str, object]] = self._build_topics()

    def respond(self, message: str) -> str:
        msg = self._normalize((message or "").strip())
        if not msg:
            return self._wrap(
                "I can help with common diabetes terms like HbA1c, glycaemic index, insulin types, carb counting, hypoglycaemia and more. What would you like to know?",
                relevance=None,
                safety=None,
                related=["HbA1c targets", "Carb counting basics", "Recognising low blood sugar"],
            )

        key, score = self._match_topic(msg)
        if not key or score < 0.35:
            return self._wrap(
                "I couldn't confidently match your question to a diabetes topic. You can ask me about HbA1c, carbohydrate counting, glycaemic index, insulin types and usage, diet tips, hypoglycaemia, hyperglycaemia, or common medications like metformin.",
                relevance=None,
                safety=None,
                related=["HbA1c", "Glycaemic index", "Hypoglycaemia treatment"],
            )

        t = self.topics[key]
        return self._wrap(t["definition"], t.get("relevance"), t.get("safety"), t.get("related", []))

    def _wrap(self, definition: str, relevance: str | None, safety: str | None, related: List[str]) -> str:
        parts: List[str] = []
        if definition:
            parts.append(definition)
        if relevance:
            parts.append(f"Why it matters: {relevance}")
        if safety:
            parts.append(f"Safety: {safety}")
        if related:
            parts.append("Related: " + ", ".join(related))
        parts.append("Would you like me to clarify or share related information?")
        return "\n\n".join(parts)

    def _match_topic(self, msg: str) -> Tuple[str | None, float]:
        best_key: str | None = None
        best_score = 0.0
        for key, data in self.topics.items():
            aliases: List[str] = data["aliases"] 
            score = self._score(msg, aliases)
            if score > best_score:
                best_key, best_score = key, score
        return best_key, best_score

    def _score(self, msg: str, aliases: List[str]) -> float:
        # Accent-insensitive, any-alias match -> confident
        nmsg = self._normalize(msg)
        for a in aliases:
            na = self._normalize(a)
            pattern = r"\b" + re.escape(na) + r"\b"
            if re.search(pattern, nmsg):
                return 1.0
        return 0.0

    def _normalize(self, text: str) -> str:
        # Lowercase and strip diacritics to match Portuguese/English variants
        t = text.lower()
        t = unicodedata.normalize('NFKD', t)
        t = t.encode('ascii', 'ignore').decode('ascii')
        return t

    def _build_topics(self) -> Dict[str, Dict[str, object]]:
        return {
            "diet_tips": {
                "aliases": [
                    "diet", "food", "meal plan", "nutrition", "what should i eat", "diabetic diet",
                    "healthy eating", "diet tips",
                    # Portuguese
                    "dieta", "alimentacao", "dicas de alimentacao", "o que devo comer", "plano de refeicoes"
                ],
                "definition": (
                    "Diet tips: Aim for a balanced plate—half non-starchy vegetables, a quarter lean protein, and a quarter whole-grain or high-fiber carbs. "
                    "Choose water or sugar-free drinks and limit ultra-processed foods and sugary beverages."
                ),
                "relevance": (
                    "Balanced meals help smooth blood glucose, support weight goals, and reduce cardiovascular risk."
                ),
                "safety": (
                    "Adjust portions and carbs to your targets. If you use insulin or sulfonylureas, consider carb content to prevent lows. Seek a dietitian for personalised advice."
                ),
                "related": ["Carbohydrate counting", "Glycaemic index", "Plate method"],
            },
            "insulin_types": {
                "aliases": [
                    "insulin", "rapid-acting", "short-acting", "intermediate", "long-acting", "ultra-long",
                    "basal", "bolus", "insulin types", "how to use insulin",
                    # Portuguese
                    "insulina", "tipos de insulina", "basal", "bolo de insulina", "como usar insulina"
                ],
                "definition": (
                    "Insulin types: Rapid/short-acting cover meals (bolus); intermediate/long-acting provide background (basal). Pumps deliver rapid-acting continuously."
                ),
                "relevance": (
                    "Knowing your insulin type and timing improves glucose control and reduces highs/lows."
                ),
                "safety": (
                    "Confirm doses and timing with your care team. Rotate injection sites. Risk of hypoglycaemia—carry quick sugar and monitor levels."
                ),
                "related": ["Hypoglycaemia", "Carbohydrate counting", "Insulin pump"],
            },
            "carb_counting": {
                "aliases": [
                    "carb counting", "carbohydrate counting", "count carbs", "insulin-to-carb ratio", "i:c",
                    "carbs per meal",
                    # Portuguese
                    "contagem de hidratos", "contagem de carboidratos", "hidratos de carbono", "carboidratos",
                    "razao insulina carboidrato"
                ],
                "definition": (
                    "Carbohydrate counting is a way to match mealtime insulin to the grams of carbohydrate you eat, often using an insulin-to-carb (I:C) ratio."
                ),
                "relevance": (
                    "Helps fine-tune post-meal glucose and gives flexibility in food choices."
                ),
                "safety": (
                    "Use accurate nutrition labels or apps. Re-check your I:C ratio with your team as needs change; account for correction insulin and activity."
                ),
                "related": ["Glycaemic index", "Insulin types", "Plate method"],
            },
            "glycaemic_index": {
               
                "aliases": [
                    "glycemic index", "glycaemic index", "gi", "low gi", "high gi",
                    "indice glicemico", "indice glicemico baixo", "indice glicemico alto",
                    "indice glicerico"
                ],
                "definition": (
                    "Glycaemic Index (GI) ranks carbs by how quickly they raise blood glucose. Low-GI foods tend to raise glucose more slowly."
                ),
                "relevance": (
                    "Choosing lower-GI carbs can help smooth post-meal spikes, especially with appropriate portions and fiber."
                ),
                "safety": (
                    "GI doesn’t reflect portion size—consider glycaemic load and overall nutrition. Monitor your own responses."
                ),
                "related": ["Carbohydrate counting", "Diet tips", "Fiber"],
            },
            "hba1c": {
                "aliases": [
                    "hba1c", "a1c", "hb a1c", "glycated haemoglobin", "glycated hemoglobin",
                    # Portuguese
                    "hemoglobina glicada", "hemoglobina glicosilada", "a1c hemoglobina"
                ],
                "definition": (
                    "HbA1c is an average of blood glucose over ~2–3 months, reported as a percentage (and often mmol/mol)."
                ),
                "relevance": (
                    "It helps assess long-term control and risk of complications. Typical targets are individualised."
                ),
                "safety": (
                    "Targets vary by age, pregnancy, comorbidities, and hypoglycaemia risk. Discuss your personal goal and testing frequency with your clinician."
                ),
                "related": ["Time in Range", "Self-monitoring", "CGM"],
            },
            "hypoglycaemia": {
                "aliases": [
                    "hypoglycaemia", "hypoglycemia", "low blood sugar", "low glucose", "hypos",
                    # Portuguese
                    "hipoglicemia", "acucar baixo", "glicose baixa"
                ],
                "definition": (
                    "Hypoglycaemia (low blood sugar) may cause shakiness, sweating, fast heartbeat, confusion, or irritability."
                ),
                "relevance": (
                    "Recognising and treating lows quickly helps prevent severe events and keeps you safe."
                ),
                "safety": (
                    "Follow the 15–15 rule: take 15g fast-acting carbs, recheck in 15 minutes, repeat if still low. Carry glucose; for severe symptoms use glucagon and seek emergency help."
                ),
                "related": ["Insulin types", "Exercise and glucose", "Glucagon"],
            },
            "hyperglycaemia": {
                "aliases": [
                    "hyperglycaemia", "hyperglycemia", "high blood sugar", "high glucose",
                    # Portuguese
                    "hiperglicemia", "acucar alto", "glicose alta"
                ],
                "definition": (
                    "Hyperglycaemia (high blood sugar) can cause thirst, frequent urination, tiredness, and blurred vision."
                ),
                "relevance": (
                    "Frequent highs increase the risk of long-term complications and, in type 1 diabetes, DKA if accompanied by ketones."
                ),
                "safety": (
                    "Hydrate, follow your sick-day plan, and check ketones if levels are very high or you feel unwell. Seek urgent care for persistent vomiting, ketones, or DKA symptoms."
                ),
                "related": ["DKA", "Sick day rules", "Insulin correction"],
            },
            "medications": {
                "aliases": [
                    "medication", "medications", "metformin", "glp-1", "glp1", "dpp-4", "dpp4", "sglt2",
                    "sulfonylurea", "sulphonylurea", "pioglitazone", "tirzepatide", "semaglutide",
                    # Portuguese
                    "metformina", "medicamentos", "sulfonilureia"
                ],
                "definition": (
                    "Common type 2 diabetes medicines include metformin; GLP-1 receptor agonists (e.g., semaglutide); SGLT2 inhibitors; DPP-4 inhibitors; sulfonylureas; and others."
                ),
                "relevance": (
                    "They lower glucose through different mechanisms and may support weight, heart, and kidney health depending on the class."
                ),
                "safety": (
                    "Side effects and suitability vary (e.g., GI upset with metformin, genital infections with SGLT2 inhibitors). Your clinician will tailor therapy to you."
                ),
                "related": ["Metformin", "GLP-1 RAs", "SGLT2 inhibitors"],
            },
        }

from __future__ import annotations

import json
import math
import re
from dataclasses import dataclass
from pathlib import Path
from typing import Any

import joblib
import numpy as np
import pandas as pd
from sklearn.metrics import (
    accuracy_score,
    average_precision_score,
    classification_report,
    confusion_matrix,
    f1_score,
    precision_score,
    recall_score,
    roc_auc_score,
)
from sklearn.model_selection import train_test_split

BASE_DIR = Path(__file__).resolve().parent.parent
MODEL_PATH = BASE_DIR / "fashion_recommendation_model.joblib"
METADATA_PATH = BASE_DIR / "fashion_metadata.json"
DATASET_PATH = BASE_DIR / "Womens Clothing E-Commerce Reviews_cleaned.csv"

DIVISION_LABELS = {
    "General": "Ukuran Reguler",
    "General Petite": "Ukuran Petite",
    "Initmates": "Koleksi Intimates",
}

DEPARTMENT_LABELS = {
    "Dresses": "Gaun & Dress",
    "Tops": "Atasan",
    "Bottoms": "Bawahan",
    "Jackets": "Jaket & Luaran",
    "Intimate": "Pakaian Dalam & Tidur",
    "Trend": "Koleksi Tren",
}

CLASS_LABELS = {
    "Blouses": "Blus",
    "Casual bottoms": "Bawahan Kasual",
    "Chemises": "Gaun Tidur / Chemise",
    "Dresses": "Gaun / Dress",
    "Fine gauge": "Rajut Halus",
    "Intimates": "Pakaian Dalam",
    "Jackets": "Jaket",
    "Jeans": "Celana Jeans",
    "Knits": "Kaos & Rajut",
    "Layering": "Daleman / Layering",
    "Legwear": "Legging & Kaos Kaki",
    "Lounge": "Pakaian Santai",
    "Outerwear": "Mantel / Outerwear",
    "Pants": "Celana Panjang",
    "Shorts": "Celana Pendek",
    "Skirts": "Rok",
    "Sleep": "Baju Tidur",
    "Sweaters": "Sweter",
    "Swim": "Baju Renang",
    "Trend": "Koleksi Tren",
}

PRESET_EXAMPLES = [
    {
        "id": "positive-dress",
        "label": "Gaun Nyaman & Pas",
        "tag": "pos",
        "age": 28,
        "positive_feedback_count": 2,
        "division_name": "General",
        "department_name": "Dresses",
        "class_name": "Dresses",
        "title": "Bahan adem dan jatuhnya bagus",
        "review_text": (
            "Suka banget sama gaun ini! Bahannya lembut, nyaman dipakai seharian, "
            "dan ukurannya pas di badan. Dipakai ke acara makan malam banyak yang muji."
        ),
    },
    {
        "id": "negative-sizing",
        "label": "Kekecilan & Mau Retur",
        "tag": "neg",
        "age": 36,
        "positive_feedback_count": 8,
        "division_name": "General",
        "department_name": "Dresses",
        "class_name": "Dresses",
        "title": "Kualitas kurang, terlalu sempit",
        "review_text": (
            "Kecewa banget, ukurannya kekecilan terutama di bagian resleting. "
            "Bahannya terasa tipis dan panas, sepertinya mau saya kembalikan."
        ),
    },
    {
        "id": "petite-blouse",
        "label": "Blus Kerja Rapi",
        "tag": "pos",
        "age": 34,
        "positive_feedback_count": 5,
        "division_name": "General Petite",
        "department_name": "Tops",
        "class_name": "Blouses",
        "title": "Cantik dan pas untuk kerja",
        "review_text": (
            "Blusnya cantik banget, kainnya halus dan jahitan rapi. "
            "Sangat cocok dipadukan dengan celana bahan atau rok kantor."
        ),
    },
    {
        "id": "borderline-fit",
        "label": "Warna Bagus tapi Longgar",
        "tag": "mix",
        "age": 31,
        "positive_feedback_count": 1,
        "division_name": "General",
        "department_name": "Tops",
        "class_name": "Knits",
        "title": "Warnanya cantik tapi agak kebesaran",
        "review_text": (
            "Warnanya bagus dan bahannya lembut, namun sayangnya potongannya agak kebesaran "
            "di bagian bahu dan terlalu longgar."
        ),
    },
]

PHRASE_HELPERS = [
    {
        "label": "+ Nyaman & pas di badan",
        "text": "Bahannya nyaman dipakai, lembut, dan pas di badan.",
        "polarity": "pos",
    },
    {
        "label": "+ Jahitan rapi & bagus",
        "text": "Kualitas bagus dan jahitan rapi, suka banget sama warnanya.",
        "polarity": "pos",
    },
    {
        "label": "+ Banyak yang muji",
        "text": "Modelnya cantik dan banyak dipuji saat dipakai.",
        "polarity": "pos",
    },
    {
        "label": "+ Kekecilan & sempit",
        "text": "Ukurannya kekecilan dan terlalu sempit saat dipakai.",
        "polarity": "neg",
    },
    {
        "label": "+ Bahan tipis & panas",
        "text": "Kecewa karena bahan tipis, terasa murah, dan panas.",
        "polarity": "neg",
    },
    {
        "label": "+ Mau dikembalikan",
        "text": "Sayangnya tidak cocok di badan, mau saya kembalikan.",
        "polarity": "neg",
    },
]

# Kamus frasa Indonesia -> padanan kosakata TF-IDF model (diurutkan dari frasa terpanjang)
ID_EN_LEXICON: list[tuple[str, str]] = sorted(
    [
        ("tidak direkomendasikan", "not recommend returning disappointed"),
        ("tidak recommended", "not recommend returning disappointed"),
        ("tidak sesuai ekspektasi", "disappointed returning"),
        ("tidak sesuai gambar", "disappointed returning"),
        ("kurang memuaskan", "disappointing poor"),
        ("sangat memuaskan", "amazing love great"),
        ("tidak nerawang", "great soft comfortable"),
        ("gak nerawang", "great soft comfortable"),
        ("ga nerawang", "great soft comfortable"),
        ("tidak menerawang", "great soft comfortable"),
        ("gak menerawang", "great soft comfortable"),
        ("ga menerawang", "great soft comfortable"),
        ("jahitan rapih", "well made great quality"),
        ("cepat rusak", "poor quality damaged"),
        ("terlalu pendek", "too short small"),
        ("terlalu panjang", "too long"),
        ("kependekan", "too short"),
        ("kepanjangan", "too long"),
        ("kusam", "dull poor color"),
        ("tidak nyaman", "uncomfortable"),
        ("kurang nyaman", "uncomfortable"),
        ("gak nyaman", "uncomfortable"),
        ("ga nyaman", "uncomfortable"),
        ("nggak nyaman", "uncomfortable"),
        ("tidak bagus", "bad disappointing"),
        ("kurang bagus", "bad disappointing"),
        ("kualitas kurang", "poor quality disappointing"),
        ("gak bagus", "bad disappointing"),
        ("ga bagus", "bad disappointing"),
        ("nggak bagus", "bad disappointing"),
        ("tidak cocok", "unflattering"),
        ("kurang cocok", "unflattering"),
        ("tidak pas", "unflattering poor fit"),
        ("kurang pas", "unflattering"),
        ("tidak suka", "dislike disappointed"),
        ("gak suka", "dislike disappointed"),
        ("tidak puas", "disappointed"),
        ("kurang puas", "disappointed"),
        ("tidak sesuai", "disappointed"),
        ("kualitas buruk", "poor quality bad"),
        ("kualitas jelek", "poor quality bad"),
        ("kualitas bagus", "great quality love"),
        ("jahitan rapi", "well made great quality"),
        ("jahitannya rapi", "well made great quality"),
        ("jahitan jelek", "poorly made cheap"),
        ("bahan murahan", "cheap fabric"),
        ("terasa murah", "looks cheap"),
        ("bahan murah", "cheap fabric"),
        ("bahan lembut", "soft fabric"),
        ("bahannya lembut", "soft fabric"),
        ("bahan adem", "comfortable soft fabric"),
        ("bahannya adem", "comfortable soft fabric"),
        ("bahan tipis", "thin sheer cheap fabric"),
        ("bahan panas", "uncomfortable hot fabric"),
        ("terasa tipis", "thin sheer cheap"),
        ("pas di badan", "flattering fits perfectly true size"),
        ("terlalu kecil", "runs small too tight"),
        ("terlalu besar", "runs huge too large"),
        ("terlalu sempit", "too tight small"),
        ("terlalu ketat", "too tight small"),
        ("terlalu longgar", "too huge baggy"),
        ("agak kebesaran", "runs large huge"),
        ("agak kekecilan", "runs small tight"),
        ("cantik banget", "gorgeous beautiful love"),
        ("suka banget", "love amazing"),
        ("bagus banget", "love great amazing"),
        ("kecewa banget", "very disappointed horrible"),
        ("nyaman dipakai", "comfortable fits great"),
        ("jatuhnya bagus", "flattering fits great"),
        ("banyak yang muji", "compliments love"),
        ("banyak dipuji", "compliments love"),
        ("mau saya kembalikan", "returning return"),
        ("mau dikembalikan", "returning return"),
        ("akan dikembalikan", "returning return"),
        ("akan diretur", "returning return"),
        ("direkomendasikan", "recommend love great"),
        ("kekecilan", "runs small tight"),
        ("kebesaran", "runs huge large"),
        ("mengecewakan", "disappointing"),
        ("kecewa", "disappointed"),
        ("menyesal", "disappointed unfortunately"),
        ("nyesel", "disappointed unfortunately"),
        ("kembalikan", "returning return"),
        ("dikembalikan", "returned returning"),
        ("retur", "returning return"),
        ("nyaman", "comfortable"),
        ("enak dipakai", "comfortable fits great"),
        ("adem", "comfortable soft"),
        ("lembut", "soft"),
        ("halus", "soft"),
        ("bagus", "great"),
        ("cantik", "beautiful gorgeous"),
        ("indah", "beautiful"),
        ("keren", "great stylish"),
        ("mantap", "amazing great"),
        ("sempurna", "perfect"),
        ("elegan", "gorgeous classy"),
        ("mewah", "gorgeous great quality"),
        ("lucu", "cute fun"),
        ("cakep", "pretty gorgeous"),
        ("rekomen", "recommend love"),
        ("recomended", "recommend love"),
        ("recommended", "recommend love"),
        ("sesuai gambar", "perfect fits true size"),
        ("puas", "love happy"),
        ("suka", "love"),
        ("cinta", "love"),
        ("cocok", "flattering fits"),
        ("pas", "fits true size"),
        ("muat", "fits"),
        ("gak muat", "too small tight"),
        ("ga muat", "too small tight"),
        ("nggak muat", "too small tight"),
        ("muji", "compliments"),
        ("dipuji", "compliments"),
        ("pujian", "compliments"),
        ("unik", "unique"),
        ("jelek", "bad horrible"),
        ("buruk", "poor bad"),
        ("parah", "horrible awful"),
        ("kapok", "disappointed returning"),
        ("aneh", "strange weird"),
        ("murahan", "cheap"),
        ("murah", "cheap"),
        ("gatal", "itchy uncomfortable"),
        ("gerah", "uncomfortable hot"),
        ("panas", "uncomfortable"),
        ("kasar", "scratchy uncomfortable"),
        ("kaku", "stiff uncomfortable"),
        ("nerawang", "sheer thin"),
        ("menerawang", "sheer thin"),
        ("transparan", "sheer thin"),
        ("tipis", "thin sheer cheap"),
        ("sempit", "tight small"),
        ("ketat", "tight"),
        ("longgar", "huge baggy"),
        ("sobek", "ripped damaged"),
        ("robek", "ripped damaged"),
        ("bolong", "ripped damaged"),
        ("rusak", "damaged poor"),
        ("cacat", "flaw defective"),
        ("luntur", "poor bad"),
        ("kotor", "stained poor"),
        ("kecil", "small"),
        ("besar", "huge"),
        ("sayangnya", "unfortunately"),
        ("gaun", "dress"),
        ("baju", "top shirt"),
        ("atasan", "top blouse"),
        ("blus", "blouse"),
        ("blusnya", "blouse"),
        ("kemeja", "shirt"),
        ("celana", "pants"),
        ("rok", "skirt"),
        ("jaket", "jacket"),
        ("sweter", "sweater"),
        ("bahan", "fabric"),
        ("bahannya", "fabric"),
        ("kain", "fabric"),
        ("kainnya", "fabric"),
        ("warna", "color"),
        ("warnanya", "color"),
        ("ukuran", "size"),
        ("ukurannya", "size"),
        ("potongannya", "cut fit"),
        ("tidak mengecewakan", "great love recommend"),
        ("ga mengecewakan", "great love recommend"),
        ("gak mengecewakan", "great love recommend"),
        ("nggak mengecewakan", "great love recommend"),
        ("tidak panas", "comfortable soft cool"),
        ("gak panas", "comfortable soft cool"),
        ("ga panas", "comfortable soft cool"),
        ("nggak panas", "comfortable soft cool"),
        ("anti gerah", "comfortable soft cool"),
        ("anti panas", "comfortable soft cool"),
        ("tidak gatal", "comfortable soft"),
        ("gak gatal", "comfortable soft"),
        ("ga gatal", "comfortable soft"),
        ("nggak gatal", "comfortable soft"),
        ("tidak tipis", "great quality soft fabric"),
        ("gak tipis", "great quality soft fabric"),
        ("ga tipis", "great quality soft fabric"),
        ("tidak kekecilan", "fits perfectly true size"),
        ("gak kekecilan", "fits perfectly true size"),
        ("ga kekecilan", "fits perfectly true size"),
        ("tidak kebesaran", "fits perfectly true size"),
        ("gak kebesaran", "fits perfectly true size"),
        ("ga kebesaran", "fits perfectly true size"),
        ("tidak sempit", "comfortable fits well"),
        ("gak sempit", "comfortable fits well"),
        ("tidak terlalu kecil", "fits true size"),
        ("tidak terlalu besar", "fits true size"),
        ("tidak kasar", "soft comfortable"),
        ("tidak kaku", "soft comfortable"),
        ("tidak luntur", "great quality"),
        ("tidak murahan", "great quality classy"),
        ("tidak kecewa", "love happy recommend"),
        ("gak kecewa", "love happy recommend"),
        ("ga kecewa", "love happy recommend"),
        ("sangat nyaman", "very comfortable love amazing"),
        ("sangat bagus", "amazing great love"),
        ("sangat lembut", "very soft comfortable"),
        ("sangat pas", "fits perfectly true size"),
        ("sangat cocok", "flattering fits perfectly"),
        ("sangat cantik", "gorgeous beautiful love"),
        ("sangat puas", "love happy amazing"),
        ("sangat kecewa", "very disappointed horrible"),
        ("kualitas sangat bagus", "great quality amazing love"),
        ("bahan sangat lembut", "very soft comfortable fabric"),
        ("jahitan rapi sekali", "well made great quality"),
        ("nyaman sekali", "very comfortable love"),
        ("bagus sekali", "amazing great love"),
        ("cantik sekali", "gorgeous beautiful love"),
        ("kecewa sekali", "very disappointed horrible"),
        ("tidak nyesel", "love happy recommend"),
        ("ga nyesel", "love happy recommend"),
        ("gak nyesel", "love happy recommend"),
        ("nggak nyesel", "love happy recommend"),
        ("sesuai ekspektasi", "perfect love great"),
        ("diluar ekspektasi", "amazing love great"),
        ("jahitan kurang rapi", "poorly made cheap"),
        ("kainnya tipis", "thin sheer cheap fabric"),
        ("kainnya lembut", "soft comfortable fabric"),
        ("bahannya kasar", "scratchy uncomfortable fabric"),
        ("bahannya kaku", "stiff uncomfortable fabric"),
        ("warnanya pudar", "faded poor color"),
        ("warnanya cantik", "gorgeous beautiful color"),
        ("modelnya bagus", "flattering stylish great"),
        ("modelnya aneh", "strange weird unflattering"),
        ("agak sempit", "runs small tight"),
        ("agak longgar", "runs large baggy"),
        ("terlalu tipis", "too thin sheer cheap"),
        ("pas banget", "fits perfectly true size"),
        ("cocok banget", "flattering fits perfectly"),
        ("rekomen banget", "recommend love amazing"),
        ("bagus bgt", "love great amazing"),
        ("jelek bgt", "horrible awful bad"),
        ("kecewa bgt", "very disappointed horrible"),
        ("enak bgt", "comfortable fits great"),
        ("nyaman bgt", "very comfortable love"),
        ("worth it", "worth great love"),
        ("mantul", "amazing great"),
        ("lumayan", "nice comfortable"),
        ("okelah", "nice good"),
        ("resleting", "zipper"),
    ],
    key=lambda pair: len(pair[0]),
    reverse=True,
)

ID_PATTERNS: list[tuple[re.Pattern[str], str, str]] = [
    (re.compile(rf"\b{re.escape(src)}\b", flags=re.IGNORECASE), src, dst)
    for src, dst in ID_EN_LEXICON
]


NEUTRAL_TOPIC_WORDS = {
    "ukuran",
    "ukurannya",
    "size",
    "fabric",
    "bahan",
    "bahannya",
    "kain",
    "kainnya",
    "warna",
    "warnanya",
    "gaun",
    "dress",
    "top",
    "shirt",
    "baju",
    "atasan",
    "blus",
    "blusnya",
    "blouse",
    "kemeja",
    "celana",
    "pants",
    "rok",
    "skirt",
    "jaket",
    "jacket",
    "sweter",
    "sweater",
    "potongannya",
    "cut",
    "fit",
    "resleting",
    "zipper",
    "color",
}


def extract_aspect_insights(full_review: str, model_review: str) -> list[dict[str, str]]:
    """Mengekstrak ringkasan aspek busana dalam Bahasa Indonesia dari ulasan."""
    raw_low = full_review.lower()
    en_low = model_review.lower()
    combined = f"{raw_low} {en_low}"
    insights: list[dict[str, str]] = []

    # 1. Ukuran & Fit
    if any(
        k in combined
        for k in ("runs small", "too tight", "kekecilan", "terlalu sempit", "too tight small", "gak muat")
    ):
        insights.append(
            {
                "aspect": "Ukuran & Potongan",
                "sentiment": "neg",
                "detail": "Terdeteksi keluhan ukuran terlalu sempit atau kekecilan",
            }
        )
    elif any(
        k in combined
        for k in ("runs large", "runs huge", "too large", "baggy", "kebesaran", "terlalu longgar", "agak longgar")
    ):
        insights.append(
            {
                "aspect": "Ukuran & Potongan",
                "sentiment": "neg",
                "detail": "Potongan dinilai terlalu besar atau agak longgar di badan",
            }
        )
    elif any(
        k in combined
        for k in ("flattering", "fits perfectly", "true size", "true to size", "pas di badan", "sangat pas")
    ):
        insights.append(
            {
                "aspect": "Ukuran & Potongan",
                "sentiment": "pos",
                "detail": "Ukuran dan potongan dinilai pas serta proporsional di badan",
            }
        )

    # 2. Bahan & Kenyamanan
    if any(
        k in combined
        for k in ("thin sheer", "sheer", "itchy", "scratchy", "stiff", "tipis", "menerawang", "nerawang", "gatal", "kasar", "kaku")
    ) and not any(k in raw_low for k in ("tidak tipis", "gak tipis", "tidak menerawang", "tidak nerawang", "tidak gatal")):
        insights.append(
            {
                "aspect": "Bahan & Tekstur",
                "sentiment": "neg",
                "detail": "Keluhan karakter kain (tipis, menerawang, atau terasa panas/kasar)",
            }
        )
    elif any(
        k in combined
        for k in ("uncomfortable", "hot fabric", "gerah", "tidak nyaman", "kurang nyaman")
    ) and not any(k in raw_low for k in ("tidak panas", "gak panas", "anti panas", "anti gerah")):
        insights.append(
            {
                "aspect": "Kenyamanan",
                "sentiment": "neg",
                "detail": "Kenyamanan pemakaian dinilai kurang (terasa gerah atau tidak nyaman)",
            }
        )
    elif any(
        k in combined
        for k in ("comfortable", "soft fabric", "soft", "adem", "lembut", "nyaman")
    ):
        insights.append(
            {
                "aspect": "Bahan & Kenyamanan",
                "sentiment": "pos",
                "detail": "Material terasa lembut, adem, dan nyaman saat dikenakan",
            }
        )

    # 3. Kualitas & Jahitan
    if any(k in combined for k in ("poor quality", "cheap", "poorly made", "damaged", "ripped", "defective", "kualitas kurang", "murahan", "jahitan jelek", "rusak", "sobek")):
        insights.append(
            {
                "aspect": "Kualitas & Jahitan",
                "sentiment": "neg",
                "detail": "Terdapat catatan pada mutu bahan, kerapian jahitan, atau cacat produk",
            }
        )
    elif any(k in combined for k in ("well made", "great quality", "jahitan rapi", "kualitas bagus")):
        insights.append(
            {
                "aspect": "Kualitas & Jahitan",
                "sentiment": "pos",
                "detail": "Kualitas bahan dan kerapian jahitan dinilai baik",
            }
        )

    # 4. Estetika & Warna
    if any(k in combined for k in ("gorgeous", "beautiful", "compliments", "stylish", "cantik", "elegan", "dipuji", "muji")):
        insights.append(
            {
                "aspect": "Model & Warna",
                "sentiment": "pos",
                "detail": "Desain dan tampilan visual mendapat respons positif",
            }
        )

    # 5. Niat Retur / Kepuasan Akhir
    if any(k in combined for k in ("returning", "return", "returned", "kembalikan", "retur", "kapok", "menyesal", "disappointed")):
        insights.append(
            {
                "aspect": "Sinyal Keputusan",
                "sentiment": "neg",
                "detail": "Mengandung sinyal kekecewaan atau rencana pengembalian barang",
            }
        )
    elif any(k in combined for k in ("recommend", "love", "perfect", "worth", "direkomendasikan", "puas", "suka banget")):
        insights.append(
            {
                "aspect": "Sinyal Keputusan",
                "sentiment": "pos",
                "detail": "Ekspresi kepuasan kuat yang mendorong rekomendasi pembelian",
            }
        )

    return insights[:4]


def translate_indonesian_fashion_review(
    text: str,
) -> tuple[str, bool, list[tuple[str, str]]]:
    translated = text
    matched_pairs: list[tuple[str, str]] = []
    for pattern, src_phrase, replacement in ID_PATTERNS:
        if pattern.search(translated):
            matched_pairs.append((src_phrase, replacement))
            translated = pattern.sub(replacement, translated)
    cleaned = re.sub(r"\s+", " ", translated).strip()
    return cleaned, len(matched_pairs) > 0, matched_pairs


@dataclass
class FashionMLService:
    model: Any
    metadata: dict[str, Any]
    df: pd.DataFrame
    taxonomy: dict[str, dict[str, list[str]]]
    evaluation_cache: dict[str, Any] | None = None

    @classmethod
    def load(cls) -> "FashionMLService":
        if not MODEL_PATH.exists():
            raise FileNotFoundError(f"Model file not found: {MODEL_PATH}")
        if not METADATA_PATH.exists():
            raise FileNotFoundError(f"Metadata file not found: {METADATA_PATH}")
        if not DATASET_PATH.exists():
            raise FileNotFoundError(f"Dataset file not found: {DATASET_PATH}")

        model = joblib.load(MODEL_PATH)
        with METADATA_PATH.open("r", encoding="utf-8") as f:
            metadata = json.load(f)

        df = pd.read_csv(DATASET_PATH)
        df["Title"] = df["Title"].fillna("").astype(str).str.strip()
        df["Review Text"] = df["Review Text"].fillna("").astype(str).str.strip()
        df["full_review"] = (df["Title"] + " " + df["Review Text"]).str.strip()

        taxonomy: dict[str, dict[str, list[str]]] = {}
        grouped = (
            df.groupby(["Division Name", "Department Name", "Class Name"])
            .size()
            .reset_index(name="count")
        )
        for _, row in grouped.iterrows():
            div = str(row["Division Name"])
            dept = str(row["Department Name"])
            cls_name = str(row["Class Name"])
            taxonomy.setdefault(div, {}).setdefault(dept, [])
            if cls_name not in taxonomy[div][dept]:
                taxonomy[div][dept].append(cls_name)

        for div in taxonomy:
            for dept in taxonomy[div]:
                taxonomy[div][dept].sort()

        service = cls(model=model, metadata=metadata, df=df, taxonomy=taxonomy)
        service.evaluation_cache = service._compute_evaluation()
        return service

    def is_valid_combination(
        self, division_name: str, department_name: str, class_name: str
    ) -> bool:
        return (
            division_name in self.taxonomy
            and department_name in self.taxonomy[division_name]
            and class_name in self.taxonomy[division_name][department_name]
        )

    def get_metadata_payload(self) -> dict[str, Any]:
        div_options = [
            {
                "value": div,
                "label": DIVISION_LABELS.get(div, div),
                "departments": {
                    dept: [
                        {"value": cls_name, "label": CLASS_LABELS.get(cls_name, cls_name)}
                        for cls_name in classes
                    ]
                    for dept, classes in sorted(depts.items())
                },
            }
            for div, depts in sorted(self.taxonomy.items())
        ]

        return {
            "model_type": type(self.model.named_steps["classifier"]).__name__,
            "target": self.metadata["target"],
            "features_num": self.metadata["features_num"],
            "features_cat": self.metadata["features_cat"],
            "feature_text": self.metadata["feature_text"],
            "department_labels": DEPARTMENT_LABELS,
            "class_labels": CLASS_LABELS,
            "division_labels": DIVISION_LABELS,
            "bounds": {
                "age": {
                    "min": int(self.df["Age"].min()),
                    "max": int(self.df["Age"].max()),
                    "median": int(self.df["Age"].median()),
                },
                "positive_feedback_count": {
                    "min": int(self.df["Positive Feedback Count"].min()),
                    "max": int(self.df["Positive Feedback Count"].max()),
                    "median": int(self.df["Positive Feedback Count"].median()),
                },
            },
            "taxonomy": div_options,
            "presets": PRESET_EXAMPLES,
            "phrase_helpers": PHRASE_HELPERS,
            "metrics": self.metadata["metrics"],
            "dataset_rows": int(len(self.df)),
        }

    def predict(
        self,
        *,
        age: int,
        positive_feedback_count: int,
        division_name: str,
        department_name: str,
        class_name: str,
        title: str,
        review_text: str,
    ) -> dict[str, Any]:
        clean_title = title.strip()
        clean_review = review_text.strip()
        full_review = f"{clean_title} {clean_review}".strip()
        model_review, translated_from_id, id_pairs = translate_indonesian_fashion_review(
            full_review
        )

        input_df = pd.DataFrame(
            [
                {
                    "Age": int(age),
                    "Positive Feedback Count": int(positive_feedback_count),
                    "Division Name": division_name,
                    "Department Name": department_name,
                    "Class Name": class_name,
                    "full_review": model_review,
                }
            ]
        )

        pred_label = int(self.model.predict(input_df)[0])
        proba = self.model.predict_proba(input_df)[0]
        prob_not_rec = float(proba[0])
        prob_rec = float(proba[1])

        explanation = self._explain_single(
            input_df, full_review, model_review, translated_from_id, id_pairs
        )
        confidence = max(prob_not_rec, prob_rec)
        if confidence >= 0.85:
            confidence_level = "Sangat Yakin"
        elif confidence >= 0.65:
            confidence_level = "Cukup Yakin"
        else:
            confidence_level = "Perbatasan"

        return {
            "prediction": pred_label,
            "label": "Recommended" if pred_label == 1 else "Not Recommended",
            "label_id": "Direkomendasikan" if pred_label == 1 else "Tidak Direkomendasikan",
            "probabilities": {
                "not_recommended": round(prob_not_rec, 6),
                "recommended": round(prob_rec, 6),
            },
            "confidence": round(confidence, 6),
            "confidence_level": confidence_level,
            "full_review": full_review,
            "model_input_review": model_review,
            "translated_from_id": translated_from_id,
            "diagnostics": explanation["diagnostics"],
            "summary": explanation["summary"],
            "explanation": explanation["contributions"],
        }

    def _explain_single(
        self,
        input_df: pd.DataFrame,
        raw_full_review: str,
        model_review: str,
        translated_from_id: bool,
        id_pairs: list[tuple[str, str]],
    ) -> dict[str, Any]:
        preprocessor = self.model.named_steps["preprocessor"]
        classifier = self.model.named_steps["classifier"]

        transformed = preprocessor.transform(input_df)
        feature_names = preprocessor.get_feature_names_out()
        coefs = classifier.coef_[0]
        intercept = float(classifier.intercept_[0])

        txt_vectorizer = preprocessor.named_transformers_["txt"]
        analyzer = txt_vectorizer.build_analyzer()
        extracted_terms = analyzer(model_review)
        vocab = txt_vectorizer.vocabulary_
        matched_terms = sorted({t for t in extracted_terms if t in vocab})

        row = transformed.getrow(0)
        nonzero_indices = row.indices
        nonzero_values = row.data

        positive_drivers: list[dict[str, Any]] = []
        negative_drivers: list[dict[str, Any]] = []
        positive_words: list[dict[str, Any]] = []
        negative_words: list[dict[str, Any]] = []
        en_term_contrib: dict[str, float] = {}
        category_net = 0.0
        numeric_net = 0.0
        text_net = 0.0
        total_logit = intercept

        for idx, val in zip(nonzero_indices, nonzero_values):
            raw_name = str(feature_names[idx])
            weight = float(coefs[idx])
            contribution = float(val * weight)
            total_logit += contribution

            if raw_name.startswith("cat__"):
                category_net += contribution
            elif raw_name.startswith("num__"):
                numeric_net += contribution
            elif raw_name.startswith("txt__"):
                text_net += contribution
                term = raw_name[5:]
                en_term_contrib[term] = contribution
                word_entry = {
                    "term": term,
                    "contribution": round(contribution, 4),
                }
                if contribution >= 0:
                    positive_words.append(word_entry)
                else:
                    negative_words.append(word_entry)

            if abs(contribution) < 1e-4:
                continue

            item = self._format_feature_item(raw_name, float(val), weight, contribution)
            if contribution >= 0:
                positive_drivers.append(item)
            else:
                negative_drivers.append(item)

        positive_drivers.sort(key=lambda x: x["contribution"], reverse=True)
        negative_drivers.sort(key=lambda x: x["contribution"])
        positive_words.sort(key=lambda x: x["contribution"], reverse=True)
        negative_words.sort(key=lambda x: x["contribution"])

        # Sorotan kata untuk teks asli pengguna (Indonesia maupun Inggris)
        highlight_terms: list[dict[str, Any]] = []
        if translated_from_id:
            for src_phrase, en_replacement in id_pairs:
                if src_phrase.lower() in NEUTRAL_TOPIC_WORDS:
                    continue
                tokens = en_replacement.lower().split()
                score = sum(en_term_contrib.get(tok, 0.0) for tok in tokens)
                # Cek bigram juga jika ada
                for a, b in zip(tokens, tokens[1:]):
                    score += en_term_contrib.get(f"{a} {b}", 0.0)
                if abs(score) >= 0.16:
                    highlight_terms.append(
                        {"term": src_phrase, "contribution": round(score, 4)}
                    )
        # Tambahkan kata Inggris langsung yang cocok pada teks (lewati kata topik netral yang lemah)
        for w in positive_words + negative_words:
            term_low = w["term"].lower()
            threshold = 0.55 if term_low in NEUTRAL_TOPIC_WORDS else 0.16
            if abs(w["contribution"]) >= threshold:
                highlight_terms.append(w)

        aspect_insights = extract_aspect_insights(raw_full_review, model_review)

        reconstructed_prob = 1.0 / (1.0 + math.exp(-total_logit))

        return {
            "diagnostics": {
                "analyzed_tokens": len(extracted_terms),
                "matched_vocab_tokens": len(matched_terms),
                "matched_terms": matched_terms[:18],
                "oov_warning": len(model_review) > 0 and len(matched_terms) == 0,
                "log_odds": round(total_logit, 4),
                "intercept": round(intercept, 4),
                "reconstructed_prob": round(reconstructed_prob, 6),
            },
            "summary": {
                "positive_words": positive_words[:8],
                "negative_words": negative_words[:8],
                "highlight_terms": highlight_terms,
                "aspect_insights": aspect_insights,
                "text_net_contribution": round(text_net, 4),
                "category_net_contribution": round(category_net, 4),
                "numeric_net_contribution": round(numeric_net, 4),
            },
            "contributions": {
                "intercept": round(intercept, 4),
                "positive": positive_drivers[:8],
                "negative": negative_drivers[:8],
            },
        }

    @staticmethod
    def _format_feature_item(
        raw_name: str, feature_value: float, weight: float, contribution: float
    ) -> dict[str, Any]:
        if raw_name.startswith("txt__"):
            group = "Kata Ulasan"
            label = f'"{raw_name[5:]}"'
        elif raw_name.startswith("cat__"):
            group = "Kategori"
            label = raw_name[5:].replace("_", " = ", 1)
        elif raw_name.startswith("num__"):
            group = "Numerik"
            label = raw_name[5:]
        else:
            group = "Fitur"
            label = raw_name

        return {
            "feature": raw_name,
            "group": group,
            "label": label,
            "value": round(feature_value, 4),
            "weight": round(weight, 4),
            "contribution": round(contribution, 4),
        }

    def _compute_evaluation(self) -> dict[str, Any]:
        X = self.df[
            [
                "Age",
                "Positive Feedback Count",
                "Division Name",
                "Department Name",
                "Class Name",
                "full_review",
            ]
        ]
        y = self.df["Recommended IND"].astype(int)

        _, X_test, _, y_test = train_test_split(
            X, y, test_size=0.2, random_state=42, stratify=y
        )

        y_pred = self.model.predict(X_test)
        y_prob = self.model.predict_proba(X_test)[:, 1]

        cm = confusion_matrix(y_test, y_pred).tolist()
        report_raw = classification_report(y_test, y_pred, output_dict=True)
        report: dict[str, Any] = report_raw if isinstance(report_raw, dict) else {}

        preprocessor = self.model.named_steps["preprocessor"]
        classifier = self.model.named_steps["classifier"]
        feature_names = preprocessor.get_feature_names_out()
        coefs = classifier.coef_[0]

        txt_mask = np.array([str(name).startswith("txt__") for name in feature_names])
        txt_indices = np.where(txt_mask)[0]
        txt_coefs = coefs[txt_indices]

        top_pos_idx = txt_indices[np.argsort(txt_coefs)[-12:][::-1]]
        top_neg_idx = txt_indices[np.argsort(txt_coefs)[:12]]

        dept_stats = (
            self.df.groupby("Department Name")
            .agg(
                count=("Recommended IND", "count"),
                recommended_rate=("Recommended IND", "mean"),
                avg_age=("Age", "mean"),
            )
            .reset_index()
            .sort_values("count", ascending=False)
        )

        age_bins = pd.cut(
            self.df["Age"],
            bins=[0, 25, 35, 50, 120],
            labels=["18–25 thn", "26–35 thn", "36–50 thn", "51+ thn"],
        )
        age_stats = (
            self.df.groupby(age_bins, observed=False)
            .agg(
                count=("Recommended IND", "count"),
                recommended_rate=("Recommended IND", "mean"),
            )
            .reset_index()
        )

        return {
            "dataset": {
                "total_rows": int(len(self.df)),
                "train_rows": int(len(self.df) - len(X_test)),
                "test_rows": int(len(X_test)),
                "recommended_count": int((y == 1).sum()),
                "not_recommended_count": int((y == 0).sum()),
                "recommended_ratio": round(float((y == 1).mean()), 4),
            },
            "metrics": {
                "accuracy": round(float(accuracy_score(y_test, y_pred)), 4),
                "roc_auc": round(float(roc_auc_score(y_test, y_prob)), 4),
                "pr_auc_positive": round(
                    float(average_precision_score(y_test, y_prob)), 4
                ),
                "pr_auc_negative": round(
                    float(average_precision_score(1 - y_test, 1.0 - y_prob)), 4
                ),
                "macro_f1": round(float(f1_score(y_test, y_pred, average="macro")), 4),
                "weighted_f1": round(
                    float(f1_score(y_test, y_pred, average="weighted")), 4
                ),
                "class_0": {
                    "precision": round(float(precision_score(y_test, y_pred, pos_label=0)), 4),
                    "recall": round(float(recall_score(y_test, y_pred, pos_label=0)), 4),
                    "f1": round(float(f1_score(y_test, y_pred, pos_label=0)), 4),
                    "support": int(report["0"]["support"]),
                },
                "class_1": {
                    "precision": round(float(precision_score(y_test, y_pred, pos_label=1)), 4),
                    "recall": round(float(recall_score(y_test, y_pred, pos_label=1)), 4),
                    "f1": round(float(f1_score(y_test, y_pred, pos_label=1)), 4),
                    "support": int(report["1"]["support"]),
                },
            },
            "confusion_matrix": {
                "matrix": cm,
                "tn": int(cm[0][0]),
                "fp": int(cm[0][1]),
                "fn": int(cm[1][0]),
                "tp": int(cm[1][1]),
            },
            "top_features": {
                "positive": [
                    {
                        "term": str(feature_names[i])[5:],
                        "weight": round(float(coefs[i]), 3),
                    }
                    for i in top_pos_idx
                ],
                "negative": [
                    {
                        "term": str(feature_names[i])[5:],
                        "weight": round(float(coefs[i]), 3),
                    }
                    for i in top_neg_idx
                ],
            },
            "department_breakdown": [
                {
                    "department": str(row["Department Name"]),
                    "department_label": DEPARTMENT_LABELS.get(
                        str(row["Department Name"]), str(row["Department Name"])
                    ),
                    "count": int(row["count"]),
                    "recommended_rate": round(float(row["recommended_rate"]), 4),
                    "avg_age": round(float(row["avg_age"]), 1),
                }
                for _, row in dept_stats.iterrows()
            ],
            "age_breakdown": [
                {
                    "segment": str(row["Age"]),
                    "count": int(row["count"]),
                    "recommended_rate": round(float(row["recommended_rate"]), 4),
                }
                for _, row in age_stats.iterrows()
            ],
            "pipeline_specs": {
                "vocab_size": int(len(preprocessor.named_transformers_["txt"].vocabulary_)),
                "total_features": int(len(feature_names)),
                "classifier": "LogisticRegression(C=1.5, class_weight='balanced', max_iter=1000)",
                "excluded_leakage_columns": ["Rating", "Clothing ID"],
            },
        }

    def query_samples(
        self,
        *,
        division: str | None = None,
        department: str | None = None,
        class_name: str | None = None,
        recommended: int | None = None,
        search: str | None = None,
        limit: int = 12,
        offset: int = 0,
    ) -> dict[str, Any]:
        subset = self.df

        if division:
            subset = subset[subset["Division Name"] == division]
        if department:
            subset = subset[subset["Department Name"] == department]
        if class_name:
            subset = subset[subset["Class Name"] == class_name]
        if recommended in (0, 1):
            subset = subset[subset["Recommended IND"] == recommended]
        if search and search.strip():
            q = search.strip().lower()
            mask = subset["full_review"].str.lower().str.contains(q, regex=False)
            subset = subset[mask]

        total = int(len(subset))
        sliced = subset.iloc[offset : offset + limit]

        items = [
            {
                "clothing_id": int(row["Clothing ID"]),
                "age": int(row["Age"]),
                "positive_feedback_count": int(row["Positive Feedback Count"]),
                "division_name": str(row["Division Name"]),
                "department_name": str(row["Department Name"]),
                "class_name": str(row["Class Name"]),
                "department_label": DEPARTMENT_LABELS.get(
                    str(row["Department Name"]), str(row["Department Name"])
                ),
                "class_label": CLASS_LABELS.get(
                    str(row["Class Name"]), str(row["Class Name"])
                ),
                "title": str(row["Title"]),
                "review_text": str(row["Review Text"]),
                "rating": int(row["Rating"]),
                "recommended_ind": int(row["Recommended IND"]),
            }
            for _, row in sliced.iterrows()
        ]

        return {
            "total": total,
            "limit": limit,
            "offset": offset,
            "items": items,
        }

    def get_random_sample(
        self, recommended: int | None = None, department: str | None = None
    ) -> dict[str, Any]:
        subset = self.df
        if department:
            filtered = subset[subset["Department Name"] == department]
            if len(filtered) > 0:
                subset = filtered
        if recommended in (0, 1):
            filtered = subset[subset["Recommended IND"] == recommended]
            if len(filtered) > 0:
                subset = filtered
        row = subset.sample(n=1).iloc[0]
        return {
            "clothing_id": int(row["Clothing ID"]),
            "age": int(row["Age"]),
            "positive_feedback_count": int(row["Positive Feedback Count"]),
            "division_name": str(row["Division Name"]),
            "department_name": str(row["Department Name"]),
            "class_name": str(row["Class Name"]),
            "department_label": DEPARTMENT_LABELS.get(
                str(row["Department Name"]), str(row["Department Name"])
            ),
            "class_label": CLASS_LABELS.get(
                str(row["Class Name"]), str(row["Class Name"])
            ),
            "title": str(row["Title"]),
            "review_text": str(row["Review Text"]),
            "rating": int(row["Rating"]),
            "recommended_ind": int(row["Recommended IND"]),
        }

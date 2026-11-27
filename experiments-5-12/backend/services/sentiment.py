"""Sentiment model (VADER) and a small labelled test set used to measure it."""
from vaderSentiment.vaderSentiment import SentimentIntensityAnalyzer

_analyzer = SentimentIntensityAnalyzer()

LABELS = ["positive", "neutral", "negative"]


def predict(text):
    """Return label and score for one piece of text.

    VADER gives a compound score from -1 (very negative) to +1 (very positive).
    The usual cut-offs are +0.05 and -0.05.
    """
    scores = _analyzer.polarity_scores(text)
    compound = scores["compound"]
    if compound >= 0.05:
        label = "positive"
    elif compound <= -0.05:
        label = "negative"
    else:
        label = "neutral"
    # confidence: how strongly the text leans to its label
    confidence = abs(compound) if label != "neutral" else scores["neu"]
    return {
        "label": label,
        "score": round(compound, 4),
        "confidence": round(confidence, 4),
        "detail": {k: round(scores[k], 3) for k in ("pos", "neu", "neg")},
    }


# 30 hand-labelled sentences (10 per class) used to evaluate the model.
TEST_SET = [
    ("The application is easy to use and very fast", "positive"),
    ("I love the new dashboard design", "positive"),
    ("Great support team, they solved my problem quickly", "positive"),
    ("The results were accurate and helpful", "positive"),
    ("This is the best update so far", "positive"),
    ("Nice charts, everything is clear", "positive"),
    ("I am happy with the performance", "positive"),
    ("Excellent work on the upload feature", "positive"),
    ("The interface looks clean and professional", "positive"),
    ("Thanks, this saved me a lot of time", "positive"),
    ("The report is generated every Monday", "neutral"),
    ("The file has three columns", "neutral"),
    ("I opened the settings page", "neutral"),
    ("The server is located in Mumbai", "neutral"),
    ("This form asks for a name and an email", "neutral"),
    ("The meeting is at 10 am tomorrow", "neutral"),
    ("Students submit the assignment online", "neutral"),
    ("The dataset contains 500 rows", "neutral"),
    ("The button is on the left side", "neutral"),
    ("Version two was released in June", "neutral"),
    ("The app keeps crashing and I lost my work", "negative"),
    ("This is the worst experience I have had", "negative"),
    ("The upload failed again, very frustrating", "negative"),
    ("Support never replied, terrible service", "negative"),
    ("The page is slow and confusing", "negative"),
    ("I hate how the menu is hidden", "negative"),
    ("Wrong results, the model is useless", "negative"),
    ("The login is broken and annoying", "negative"),
    ("Bad design, I could not find anything", "negative"),
    ("I am disappointed with this update", "negative"),
]


def evaluate():
    """Run the model on TEST_SET and return accuracy, per-class metrics and a confusion matrix."""
    index = {label: i for i, label in enumerate(LABELS)}
    matrix = [[0] * len(LABELS) for _ in LABELS]  # rows = actual, columns = predicted
    for text, actual in TEST_SET:
        predicted = predict(text)["label"]
        matrix[index[actual]][index[predicted]] += 1

    total = len(TEST_SET)
    correct = sum(matrix[i][i] for i in range(len(LABELS)))
    per_class = {}
    for i, label in enumerate(LABELS):
        tp = matrix[i][i]
        predicted_as = sum(matrix[r][i] for r in range(len(LABELS)))
        actual_count = sum(matrix[i])
        precision = tp / predicted_as if predicted_as else 0.0
        recall = tp / actual_count if actual_count else 0.0
        f1 = 2 * precision * recall / (precision + recall) if precision + recall else 0.0
        per_class[label] = {
            "precision": round(precision, 3),
            "recall": round(recall, 3),
            "f1": round(f1, 3),
        }

    macro = {
        m: round(sum(per_class[c][m] for c in LABELS) / len(LABELS), 3)
        for m in ("precision", "recall", "f1")
    }
    return {
        "test_size": total,
        "accuracy": round(correct / total, 3),
        "per_class": per_class,
        "macro": macro,
        "labels": LABELS,
        "confusion_matrix": matrix,
    }

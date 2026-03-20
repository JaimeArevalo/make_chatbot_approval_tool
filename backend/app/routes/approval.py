import re
from fastapi import APIRouter, HTTPException, Query, Depends
from typing import List, Optional
from app.database import mongo_client
from app.models.approval import StatusUpdateRequest, EditQuestionRequest
from app.utils.auth import get_db_name_from_token
from app.utils.gpt import generate_embedding_for_question
from typing import Literal


router = APIRouter()


@router.get("/list")
async def get_questions_by_status(
    status: Optional[Literal["all", "approved", "pending", "rejected"]] = Query(
        "all", description="Filter by metadata.status"
    ),
    category: Optional[str] = Query(
        None, description="Filter by metadata.category"
    ),
    search: Optional[str] = Query(
        None, description="Text to search in question, answer, source, status"
    ),
    sort: List[str] = Query(
        ["date:desc"],
        description="Multiple sort criteria. Example: sort=status:asc&sort=date:desc",
    ),
    page: int = Query(1, ge=1, description="Page number"),
    limit: int = Query(10, ge=5, le=50, description="Items per page"),
    db_name: str = Depends(get_db_name_from_token),
):
    collection = mongo_client[db_name]["learning"]

    query = {}
    if status != "all":
        query["metadata.status"] = status

    if category:
        if category == "uncategorized":
            query["$or"] = [
                {"metadata.category": "uncategorized"},
                {"metadata.category": {"$exists": False}},
            ]
        elif category != "all":
            query["metadata.category"] = category

    if search:
        regex = {"$regex": re.escape(search), "$options": "i"}
        query["$or"] = [
            {"metadata.question": regex},
            {"metadata.answer": regex},
            {"metadata.status": regex},
            {"metadata.source": regex},
            {"metadata.category": regex},
        ]

    field_map = {
        "question": "question",
        "source": "metadata.source",
        "date": "metadata.date",
        "usage_count": "metadata.usage_count",
        "status": "metadata.status",
        "category": "metadata.category",
    }

    sort_criteria = []
    for part in sort:
        if ":" not in part:
            continue
        field, direction = part.split(":")
        mongo_field = field_map.get(field)
        if mongo_field:
            sort_criteria.append((mongo_field, 1 if direction == "asc" else -1))

    if not sort_criteria:
        sort_criteria = [("metadata.date", -1)]

    skip = (page - 1) * limit

    cursor = (
        collection.find(query, {"_id": 0, "embedding": 0})
        .sort(sort_criteria)
        .skip(skip)
        .limit(limit)
    )
    total = await collection.count_documents(query)

    results = []
    async for doc in cursor:
        doc["id"] = str(doc.get("id", ""))
        results.append(doc)

    return {
        "total": total,
        "page": page,
        "limit": limit,
        "results": results,
    }


@router.patch("/update/{question_id}")
async def update_question_status(
    question_id: str,
    payload: StatusUpdateRequest,
    db_name: str = Depends(get_db_name_from_token),
):
    collection = mongo_client[db_name]["learning"]

    result = await collection.update_one(
        {"id": question_id}, {"$set": {"metadata.status": payload.status}}
    )

    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Question not found")

    return {"status": "success", "message": f"Status updated to {payload.status}"}


@router.patch("/edit/{question_id}")
async def edit_question_fields(
    question_id: str,
    payload: EditQuestionRequest,
    db_name: str = Depends(get_db_name_from_token),
):
    collection = mongo_client[db_name]["learning"]

    update_fields = {}
    if payload.question is not None:
        update_fields["metadata.question"] = payload.question
        update_fields["embedding"] = generate_embedding_for_question(payload.question)
    if payload.answer is not None:
        update_fields["metadata.answer"] = payload.answer
    if payload.category is not None:
        update_fields["metadata.category"] = payload.category

    if not update_fields:
        raise HTTPException(status_code=400, detail="No fields to update")

    if getattr(payload, "edited", None) is True:
        update_fields["metadata.edited"] = True

    result = await collection.update_one(
        {"id": question_id}, {"$set": update_fields}
    )

    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Question not found")

    return {"status": "success", "message": "Fields updated", "updated": update_fields}


@router.get("/summary")
async def get_questions_summary(
    db_name: str = Depends(get_db_name_from_token),
):
    collection = mongo_client[db_name]["learning"]

    pipeline = [{"$group": {"_id": "$metadata.status", "count": {"$sum": 1}}}]

    cursor = await collection.aggregate(pipeline)
    docs = await cursor.to_list(length=None)

    counts = {"pending": 0, "approved": 0, "rejected": 0}

    for doc in docs:
        status = doc["_id"]
        count = doc["count"]
        if status in counts:
            counts[status] = count

    total = sum(counts.values())

    return {
        "total": total,
        "pending": counts["pending"],
        "approved": counts["approved"],
        "rejected": counts["rejected"],
    }

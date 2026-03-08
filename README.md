# Student Performance Intelligence API

A full-stack application for monitoring and predicting student academic performance. 

## Features
- PostgreSQL Database using SQLAlchemy ORM
- FastAPI for high-performance REST endpoints
- Scikit-learn Logistic Regression for Academic Risk Prediction
- Streamlit application displaying analytical KPIs and graphs (Plotly)

## Prerequisites

- Python 3.8+
- PostgreSQL
- Pip

## Database Setup

1. Make sure PostgreSQL is installed and running on your machine.
2. Create a database named `student_db`.
    - Note: Assuming default local postgres instance username `postgres` and password `password`.
3. Set your database credentials in `backend/database.py` (Default target: `postgresql://postgres:password@localhost:5432/student_db`).
   Alternatively, export it as an environment variable:
   ```bash
   export DATABASE_URL="postgresql://username:password@localhost:5432/student_db"
   ```

## Installation

1. Navigate to the project directory:
   ```bash
   cd c:/Dbms-project
   ```
2. Install the Python requirements:
   ```bash
   pip install -r requirements.txt
   ```

## Running the Application

### 1. Backend API (FastAPI)

In a terminal, navigate to the `c:/Dbms-project` directory.
Run the FastAPI server using Uvicorn:
```bash
uvicorn backend.main:app --reload
```
The backend starts at `http://localhost:8000`. 
Swagger UI with API Documentation is available at `http://localhost:8000/docs`. Wait a few moments for the database schemas to build.

### 2. Training the Machine Learning Model (Optional)

The backend provides a fallback mechanism, but if you have inserted some records via your database or `add-grade` API endpoints, execute the training script manually:
```bash
python backend/ml/train.py
```
This saves the serialized Logistic Regression `model.pkl`.

### 3. Frontend App (Streamlit Dashboard)

In a new terminal window or tab, navigate to the `c:/Dbms-project` directory.
Run the Streamlit application:
```bash
streamlit run frontend/app.py
```
This launches the UI dashboard, typically to `http://localhost:8501`.

## Architecture Details

- `backend/models.py`: Defines SQL schemas 
- `backend/schemas.py`: Input/Output validations
- `backend/crud.py`: Database operations including metrics calculations
- `backend/ml/`: Houses scikit-learn training sequences and predictions
- `frontend/app.py`: Analytics viewer and API caller connecting to our ML prediction pipeline.


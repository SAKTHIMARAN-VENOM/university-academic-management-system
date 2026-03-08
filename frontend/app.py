import streamlit as st
import requests
import pandas as pd
import plotly.express as px

API_URL = "http://localhost:8000"

st.set_page_config(page_title="Student Performance Intelligence Dashboard", layout="wide")

st.title("Student Performance Intelligence Dashboard")

# KPIs
try:
    stats_resp = requests.get(f"{API_URL}/stats")
    if stats_resp.status_code == 200:
        stats = stats_resp.json()
        col1, col2 = st.columns(2)
        col1.metric("Total Students", stats["total_students"])
        col2.metric("Overall Average Marks", f"{stats['average_marks']:.2f}")
    else:
        st.warning("Could not load general stats.")
except Exception:
    st.error("Failed to fetch KPIs. Is the backend running?")

st.markdown("---")

col_left, col_right = st.columns(2)

with col_left:
    st.subheader("Top 5 Students")
    try:
        top_resp = requests.get(f"{API_URL}/top-students")
        if top_resp.status_code == 200:
            top_students = top_resp.json()
            if top_students:
                df_top = pd.DataFrame(top_students)
                st.dataframe(df_top, use_container_width=True)
                
                # Plotly chart
                fig = px.bar(
                    df_top, 
                    x="name", 
                    y="average_marks", 
                    title="Top 5 Students Average Marks", 
                    color="average_marks",
                    labels={"name": "Student Name", "average_marks": "Average Marks"}
                )
                st.plotly_chart(fig, use_container_width=True)
            else:
                st.info("No student data available yet.")
    except Exception:
        st.error("Failed to fetch top students.")

with col_right:
    st.subheader("Student Risk Prediction")
    student_id = st.number_input("Enter Student ID", min_value=1, step=1)
    if st.button("Predict Risk"):
        try:
            perf_resp = requests.get(f"{API_URL}/student-performance/{student_id}")
            if perf_resp.status_code == 200:
                perf = perf_resp.json()
                st.write(f"**Name:** {perf['name']}")
                st.write(f"**Average Marks:** {perf['average_marks']:.2f}")
                st.write(f"**Failed Subjects:** {perf['failed_subjects']}")
                
                risk_resp = requests.post(f"{API_URL}/predict-risk/{student_id}")
                if risk_resp.status_code == 200:
                    risk = risk_resp.json()
                    st.write(f"**Risk Level:** {risk['risk_level']}")
                    st.write(f"**Risk Probability:** {risk['risk_probability']:.2%} ")
                    
                    if risk['risk_level'] == "High":
                        st.error("Student is at High Risk!")
                    elif risk['risk_level'] == "Medium":
                        st.warning("Student is at Medium Risk.")
                    else:
                        st.success("Student is at Low Risk.")
            else:
                st.warning("Student not found.")
        except Exception:
            st.error("Failed to fetch prediction.")

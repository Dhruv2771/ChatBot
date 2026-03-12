%%writefile app.py
import streamlit as st
from openai import OpenAI

# ---------------- PAGE SETTINGS ----------------
st.set_page_config(page_title="Product Recommendation Chatbot", page_icon="🛍️")

st.title("🛍️ Product Recommendation Chatbot")
st.info("Select category and budget from sidebar, then ask what product you need.")

# ---------------- CUSTOM STYLING ----------------
st.markdown("""
<style>
.stButton>button {
    background-color: #ff4b4b;
    color: white;
    border-radius: 8px;
    height: 40px;
}
</style>
""", unsafe_allow_html=True)

# ---------------- SIDEBAR ----------------
with st.sidebar:
    st.header("🔍 Filter Options")

    category = st.selectbox(
        "Select Category",
        ["Electronics", "Fashion", "Books", "Home & Kitchen", "Fitness"]
    )

    budget = st.slider("Select Your Budget (₹)", 1000, 100000, 10000)

    if st.button("🗑 Clear Chat"):
        st.session_state.messages = []
        st.rerun()

# ---------------- OpenAI Client ----------------
client = OpenAI(api_key="YOUR_API_KEY_HERE")

# ---------------- Initialize Chat ----------------
if "messages" not in st.session_state:
    st.session_state.messages = [
        {
            "role": "system",
            "content": f"""
            You are a smart product recommendation assistant.
            Recommend 3 products from the category: {category}.
            The user's budget is ₹{budget}.
            Keep each recommendation short (one line).
            Only suggest products within budget.
            """
        }
    ]

# ---------------- Display Old Messages ----------------
for message in st.session_state.messages:
    if message["role"] != "system":
        with st.chat_message(message["role"]):
            st.markdown(message["content"])

# ---------------- User Input ----------------
prompt = st.chat_input("What product are you looking for?")

if prompt:
    st.session_state.messages.append({"role": "user", "content": prompt})

    with st.chat_message("user"):
        st.markdown(prompt)

    with st.chat_message("assistant"):
        with st.spinner("Finding best products for you..."):
            response = client.chat.completions.create(
                model="gpt-3.5-turbo",
                messages=st.session_state.messages
            )

            reply = response.choices[0].message.content

            # Split into product lines
            products = reply.split("\n")

            for product in products:
                if product.strip() != "":
                    with st.container():
                        col1, col2 = st.columns([3, 1])


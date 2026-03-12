import streamlit as st
import requests

st.set_page_config(page_title="Price Comparison Bot", page_icon="🛒")

st.title(" Price Comparison Chatbot")

if "chat" not in st.session_state:
    st.session_state.chat = []

for msg in st.session_state.chat:
    with st.chat_message(msg["role"]):
        st.markdown(msg["content"])

query = st.chat_input("Search product...")

if query:
    st.session_state.chat.append({"role": "user", "content": query})
    with st.chat_message("user"):
        st.markdown(query)

    res = requests.post(
        "http://localhost:5000/chat",
        json={"query": query}
    ).json()

    with st.chat_message("assistant"):
        if "cheapest" in res:
            cheapest = res["cheapest"]
            reply = (
                f"💰 **Cheapest Price Found**\n\n"
                f"**{cheapest['name']}**\n"
                f"₹{cheapest['price']} on **{cheapest['source']}**"
            )
        else:
            reply = " No matching products found"

        st.markdown(reply)
        st.session_state.chat.append({"role": "assistant", "content": reply})

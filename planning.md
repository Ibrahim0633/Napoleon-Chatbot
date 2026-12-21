# Napoleon Chat UI Planning

These sketches reconstruct the design ideas behind the interface. They show how the layout, conversation flow and interaction details can be developed before reaching the current React interface. The last image is a screenshot of the running application.

## 1. Initial layout

The first sketch focuses on the basic chat structure. Napoleon's identity sits at the top, the conversation occupies the middle, and the message input sits at the bottom. Suggested replies give users a simple way to continue the conversation.

![Pencil sketch of the initial chat layout](planning-assets/01-pencil-wireframe.jpg)

## 2. Desktop layout study

This study compares a basic rectangular layout with a rounded chat card. The second version separates the header, messages, suggested replies and input more clearly. The avatar shapes are placeholders at this stage.

![Two desktop layout sketches](planning-assets/desktop-layout-study.jpg)

## 3. Conversation flow

The greeting can lead to different topics. Each choice opens a prepared reply and gives the user a way to continue. This sketch shows the idea behind the linked dialogue nodes in the project.

![Sketch of the greeting and conversation branches](planning-assets/conversation-flow-sketch.jpg)

## 4. Colour and interface concept

The colour study introduces a dark background, a Napoleon avatar, green user messages and outlined reply buttons. A subtle French theme helps give the chat its historical setting. The header also makes room for the menu and the Start over control.

![Colour concept for the Napoleon chat interface](planning-assets/02-colour-concept.jpg)

## 5. Mobile layout

The mobile study considers a narrow screen. The header and message input remain easy to find while the conversation uses the available width. The second view explores the empty sidebar opening over the chat.

![Mobile chat and sidebar sketches](planning-assets/mobile-layout-sketch.jpg)

## 6. Interaction states

This sketch separates three interface states. Typing dots show that a reply is being prepared, the choice buttons offer a next step, and the menu opens the sidebar. The sidebar is currently empty.

![Sketches of typing, choices and the menu](planning-assets/interaction-states-sketch.jpg)

## 7. Current interface

The current React interface brings these ideas together. It includes the header, conversation area, suggested replies, message field and Send button. The dark theme uses a repeating pattern, and the layout adapts to smaller screens.

![Screenshot of the running Napoleon chatbot](planning-assets/03-current-interface.png)

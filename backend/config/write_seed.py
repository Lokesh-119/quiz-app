import json, textwrap

questions = []

# ─── HTML ───────────────────────────────────────────────────────────────────
html_b = [
  {"category":"HTML","difficulty":"Beginner","topic":"Basics","question":"What does HTML stand for?","options":["Hyper Text Markup Language","High Tech Modern Language","Home Tool Markup Language","Hyperlink Text Mark Language"],"correctAnswer":"Hyper Text Markup Language"},
  {"category":"HTML","difficulty":"Beginner","topic":"Basics","question":"Which tag is used for the largest heading?","options":["<h6>","<heading>","<h1>","<head>"],"correctAnswer":"<h1>"},
  {"category":"HTML","difficulty":"Beginner","topic":"Tags","question":"Which element defines a paragraph?","options":["<para>","<p>","<paragraph>","<pg>"],"correctAnswer":"<p>"},
  {"category":"HTML","difficulty":"Beginner","topic":"Tags","question":"Which attribute specifies an inline style?","options":["class","styles","style","css"],"correctAnswer":"style"},
  {"category":"HTML","difficulty":"Beginner","topic":"Links","question":"Which tag creates a hyperlink?","options":["<link>","<a>","<href>","<url>"],"correctAnswer":"<a>"},
  {"category":"HTML","difficulty":"Beginner","topic":"Images","question":"Which attribute specifies the image source?","options":["href","link","src","url"],"correctAnswer":"src"},
  {"category":"HTML","difficulty":"Beginner","topic":"Lists","question":"Which tag creates an unordered list?","options":["<ol>","<list>","<ul>","<li>"],"correctAnswer":"<ul>"},
  {"category":"HTML","difficulty":"Beginner","topic":"Lists","question":"Which tag defines a list item?","options":["<item>","<li>","<list>","<it>"],"correctAnswer":"<li>"},
  {"category":"HTML","difficulty":"Beginner","topic":"Structure","question":"Which tag contains the visible page content?","options":["<head>","<html>","<body>","<main>"],"correctAnswer":"<body>"},
  {"category":"HTML","difficulty":"Beginner","topic":"Structure","question":"Which tag is used to define the document type?","options":["<html>","<!DOCTYPE html>","<doctype>","<type>"],"correctAnswer":"<!DOCTYPE html>"},
]
html_i = [
  {"category":"HTML","difficulty":"Intermediate","topic":"Forms","question":"Which input type is used for a checkbox?","options":["type=check","type=checkbox","type=bool","type=select"],"correctAnswer":"type=checkbox"},
  {"category":"HTML","difficulty":"Intermediate","topic":"Forms","question":"What does the for attribute in a label element do?","options":["Sets font size","Links label to a form element by id","Defines form action","Sets label color"],"correctAnswer":"Links label to a form element by id"},
  {"category":"HTML","difficulty":"Intermediate","topic":"Semantics","question":"Which tag represents a self-contained composition?","options":["<div>","<section>","<article>","<content>"],"correctAnswer":"<article>"},
  {"category":"HTML","difficulty":"Intermediate","topic":"Semantics","question":"Which element defines navigation links?","options":["<menu>","<nav>","<links>","<header>"],"correctAnswer":"<nav>"},
  {"category":"HTML","difficulty":"Intermediate","topic":"Tables","question":"Which tag defines a table header cell?","options":["<td>","<th>","<thead>","<header>"],"correctAnswer":"<th>"},
  {"category":"HTML","difficulty":"Intermediate","topic":"Forms","question":"Which attribute makes a form field required?","options":["mandatory","required","must","validate"],"correctAnswer":"required"},
  {"category":"HTML","difficulty":"Intermediate","topic":"Media","question":"Which tag embeds a video in HTML5?","options":["<media>","<embed>","<video>","<movie>"],"correctAnswer":"<video>"},
  {"category":"HTML","difficulty":"Intermediate","topic":"Forms","question":"What does the action attribute of a form specify?","options":["Form style","URL to send form data","Form method","Form id"],"correctAnswer":"URL to send form data"},
  {"category":"HTML","difficulty":"Intermediate","topic":"Attributes","question":"Which attribute opens a link in a new tab?","options":["target=_blank","open=new","tab=new","href=_new"],"correctAnswer":"target=_blank"},
  {"category":"HTML","difficulty":"Intermediate","topic":"Semantics","question":"Which element represents introductory content or navigation aids?","options":["<top>","<header>","<intro>","<nav>"],"correctAnswer":"<header>"},
]
html_a = [
  {"category":"HTML","difficulty":"Advanced","topic":"Semantics","question":"What is the purpose of the main element?","options":["Main script block","Primary content of the document","Main heading","Main stylesheet"],"correctAnswer":"Primary content of the document"},
  {"category":"HTML","difficulty":"Advanced","topic":"Accessibility","question":"Which attribute improves accessibility for images?","options":["title","alt","src","img"],"correctAnswer":"alt"},
  {"category":"HTML","difficulty":"Advanced","topic":"Metadata","question":"Where is meta charset=UTF-8 typically placed?","options":["In body","Inside head","After html","In footer"],"correctAnswer":"Inside head"},
  {"category":"HTML","difficulty":"Advanced","topic":"Accessibility","question":"What does the aria-label attribute do?","options":["Adds a visible label","Provides accessible name for screen readers","Styles the element","Hides the element"],"correctAnswer":"Provides accessible name for screen readers"},
  {"category":"HTML","difficulty":"Advanced","topic":"Forms","question":"What is the purpose of the datalist element?","options":["Creates a dropdown only","Provides autocomplete suggestions for an input","Defines a data table","Stores form data"],"correctAnswer":"Provides autocomplete suggestions for an input"},
  {"category":"HTML","difficulty":"Advanced","topic":"Canvas","question":"What is the canvas element used for?","options":["Embedding PDFs","Drawing graphics via JavaScript","Displaying images only","Creating forms"],"correctAnswer":"Drawing graphics via JavaScript"},
  {"category":"HTML","difficulty":"Advanced","topic":"Storage","question":"Which HTML5 API stores data in the browser with no expiry?","options":["sessionStorage","localStorage","cookies","indexedDB"],"correctAnswer":"localStorage"},
  {"category":"HTML","difficulty":"Advanced","topic":"Performance","question":"What does the defer attribute on a script tag do?","options":["Loads script immediately","Defers script execution until HTML is parsed","Disables the script","Loads script asynchronously"],"correctAnswer":"Defers script execution until HTML is parsed"},
  {"category":"HTML","difficulty":"Advanced","topic":"Semantics","question":"Which element is used for a side note or tangentially related content?","options":["<note>","<aside>","<section>","<div>"],"correctAnswer":"<aside>"},
  {"category":"HTML","difficulty":"Advanced","topic":"Forms","question":"What does the novalidate attribute on a form do?","options":["Validates all fields","Disables browser-native form validation","Requires all fields","Submits without data"],"correctAnswer":"Disables browser-native form validation"},
]
questions += html_b + html_i + html_a
print(f"HTML: {len(html_b+html_i+html_a)}")


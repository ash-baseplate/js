let img = document.querySelector("img");
let btn = document.getElementById("fetch-new");
const dogURL = "https://dog.ceo/api/breeds/image/random";
const catURL = "https://cataas.com/cat?position=center&json=true";
let dogbtn = document.getElementById("dog");
let catbtn = document.getElementById("cat");
let msgContainer = document.getElementsByClassName("msg-container")[0];
let mainContainer = document.getElementsByClassName("main-container")[0];
let currentURL = dogURL;

const setMode = (url, label) => {
  currentURL = url;
  msgContainer.classList.add("hide");
  mainContainer.classList.remove("hide");
  btn.textContent = label;
  getImg();
};

dogbtn.addEventListener("change", () => setMode(dogURL, "Fetch New Dog"));
catbtn.addEventListener("change", () => setMode(catURL, "Fetch New Cat"));

// Using async/await
// const getImg = async () => {
//   try {
//     const response = await fetch(currentURL);
//     const data = await response.json();
//     const imgurl = currentURL === dogURL ? data.message : data.url;

//     img.setAttribute("src", imgurl);
//   } catch (error) {
//     console.error("Failed to fetch image:", error);
//   }
// };

//usig promises
const getImg = () => {
  try {
    const res = fetch(currentURL)
      .then((response) => response.json())
      .then((data) => {
        const imgurl = currentURL === dogURL ? data.message : data.url;
        img.setAttribute("src", imgurl);
      })
      .catch((error) => console.error("Failed to fetch image:", error));
  } catch (error) {
    console.error("Failed to fetch image:", error);
  }
};

btn.addEventListener("click", getImg);

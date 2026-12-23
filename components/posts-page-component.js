import { formatDateToNow } from "../helpers.js";
import { USER_POSTS_PAGE } from "../routes.js";
import { renderHeaderComponent } from "./header-component.js";
import { posts, goToPage, getToken, updatePost } from "../index.js";
import { addLike, removeLike } from "../api.js";


export function renderPostsPageComponent({ appEl }) {
  const postsHtml = posts
    .map((post) => {
      const likeImg = post.isLiked
        ? "./assets/images/like-active.svg"
        : "./assets/images/like-not-active.svg";

      return `
        <li class="post">
          <div class="post-header" data-user-id="${post.user.id}">
            <img src="${post.user.imageUrl}" class="post-header__user-image">
            <p class="post-header__user-name">${post.user.name}</p>
          </div>
          <div class="post-image-container">
            <img class="post-image" src="${post.imageUrl}">
          </div>
          <div class="post-likes">
            <button data-post-id="${post.id}" class="like-button">
              <img src="${likeImg}">
            </button>
            <p class="post-likes-text">
              Нравится: <strong>${post.likes.length}</strong>
            </p>
          </div>
          <p class="post-text">
            <span class="user-name">${post.user.name}</span>
            ${post.description}
          </p>
                  <p class="post-date">
            ${formatDateToNow(post.createdAt)}
          </p>

        </li>
      `;
    })
    .join("");

  const appHtml = `
    <div class="page-container">
      <div class="header-container"></div>
      <ul class="posts">
        ${postsHtml}
      </ul>
    </div>`;

  appEl.innerHTML = appHtml;

  renderHeaderComponent({
    element: document.querySelector(".header-container"),
  });

  for (let userEl of document.querySelectorAll(".post-header")) {
    userEl.addEventListener("click", () => {
      goToPage(USER_POSTS_PAGE, {
        userId: userEl.dataset.userId,
      });
    });
  }

  for (let likeEl of document.querySelectorAll(".like-button")) {
    likeEl.addEventListener("click", () => {
      const postId = likeEl.dataset.postId;
      const post = posts.find((item) => item.id === postId);
      const token = getToken();

      if (!token) {
        alert("Авторизуйтесь, чтобы ставить лайки");
        return;
      }

      const likeAction = post.isLiked ? removeLike : addLike;

      likeAction({ postId, token })
        .then((data) => {
          updatePost(data.post);
        })
        .catch((error) => {
          alert(error.message);
        });
    });
  }
}

import controller from '../controller/index.js';
import store from '../store/index.js';
import {escapeHTML} from '../utils.js';

export default class MovieDetails {
  constructor(id) {
    store.pubsub.subscribe('movieDetailsUpdated', (data) => this.render(data));
    store.pubsub.subscribe('movieDetailsLoading', (data) => this.startSpinner(data));
    this.element = document.querySelector(`[data-js=movie-${id}] [data-js=details]`);
    this.id = id;

    this.toggle = document.querySelector(`[data-js=movie-${id}] [data-js=toggle-details]`);
    this._initClickListener();
  }

  _initClickListener() {
    this.toggle.addEventListener('click', () => {
      if (this._isExpanded()) {
        this._hideAnimation();
      } else if (this.element.childElementCount === 0) {
        // Load content and show spinner before loading
        this._setExpanded(true);
        controller.loadMovieDetails(this.id);
      } else {
        // Show animation when the details are opened again after they are loaded
        this._showAnimation();
      }
    });
  }

  // aria-expanded holds the state: screen readers announce it, and the CSS shows the matching icon
  _isExpanded() {
    return this.toggle.getAttribute('aria-expanded') === 'true';
  }
  _setExpanded(expanded) {
    this.toggle.setAttribute('aria-expanded', String(expanded));
  }

  render(movie) {
    if (this.id !== movie.id) return;
    this.element.classList.add('d-none');
    const video = this._addVideoToDetails(movie.video);
    const reviews = this._addReviewsToDetails(movie.reviews);
    const similarMovies = this._addSimilarMoviesToDetails(movie.similar);
    this.element.innerHTML = `
      <div class="video">${video}</div>
      <div class="reviews">
        <div class="reviews__header">What people say about this movie:</div>
        ${reviews}
      </div>
      <div class="similar-movies">
        <div class="similar-movies__header">You might also like:</div>
        ${similarMovies}
      </div>
    `;

    // The details may have been closed while loading
    if (this._isExpanded()) {
      this._showAnimation();
    }
  }
  startSpinner(movieId) {
    if (this.id !== movieId) return;
    this.element.classList.remove('d-none');
    this.element.innerHTML = `
      <div class="loading">
        <div class="loader"></div>
      </div>
    `;
  }
  _addVideoToDetails(video) {
    if (video.site === 'YouTube') {
      return `
        <div class="video__title">
          ${escapeHTML(video.name)}
        </div>
        <iframe
         class="video__player"
         title="${escapeHTML(video.name)}"
         width="560"
         height="315"
         src="https://www.youtube-nocookie.com/embed/${escapeHTML(video.key)}"
         allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
         allowfullscreen>
         </iframe>
      `
    }
    return 'No video to show';
  }
  _addReviewsToDetails(reviews) {
    return reviews.length ? reviews.map(review => {
      return `
        <div class="review">
          <div class="review__byauthor">
            <span>by </span>
            <span class="review__byauthor">
              ${escapeHTML(review.author)}
            </span>
            <span>:</span>
          </div>
          <blockquote class="review__text">
            ${escapeHTML(review.content)}
          </blockquote>
        </div>
      `
    }).join(''): 'No reviews found';
  }
  _addSimilarMoviesToDetails(similarMovies) {
    return `
      <div class="similar-movies__text">
        ${similarMovies.length ? similarMovies.map(movie => escapeHTML(movie.title)).join(' | '): 'No similar movies found'}
      </div>
    `;
  }
  _showAnimation() {
    // Cancel a pending hide, if the details are opened again during the closing animation
    clearTimeout(this.hideTimer);
    this._setExpanded(true);
    // Make details div visible
    this.element.classList.remove('d-none');
    // Then, add a little delay to make sure the animation will work
    setTimeout(() => {
      this.element.classList.remove('scale-animation-end');
      this.element.classList.add('scale-animation-begin');
    }, 10);
  }
  _hideAnimation() {
    this._setExpanded(false);
    this.element.classList.add('scale-animation-end');
    this.element.classList.remove('scale-animation-begin');
    // Wait for the animation to end before hiding the div
    this.hideTimer = setTimeout(() => {
      this.element.classList.add('d-none');
    }, 300);
  }
}

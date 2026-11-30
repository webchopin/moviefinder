const movie = id => ({
    id,
    title: `Movie ${id}`,
    poster_path: '/poster.jpg',
    release_date: '2026-01-01',
    // 12 is missing from the mocked genres list
    genre_ids: [28, 12],
    vote_average: 7.5,
    overview: `Overview of movie ${id}`,
});

const moviePage = (page, offset, totalPages) => ({
    page,
    total_pages: totalPages,
    results: Array.from({length: 20}, (_, i) => movie(offset + (page - 1) * 20 + i + 1)),
});

export function mockTmdb({ delay = 0, totalPages = 5 } = {}) {
    cy.intercept('GET', '**/genre/movie/list*', { genres : [{ id: 28, name: 'Action' }] }).as('genres');

    cy.intercept('GET', '**/movie/now_playing*', req => {
        req.reply({ body: moviePage(Number(req.query.page), 0, totalPages), delay });
    }).as('inTheaters');

    cy.intercept('GET', '**/search/movie*', req => {
        if (req.query.query === '1nonexistingmovie') {
            return req.reply({ page: 1, total_pages: 0, results: [] });
        }
        req.reply({ body: moviePage(Number(req.query.page), 1000, totalPages), delay });
    }).as('search');

    cy.intercept('GET', /\/movie\/\d+\?/, {
        videos: { results: [{ site: 'YouTube', key: 'abc', name: 'Trailer' }] },
        reviews: { results: [{ author: 'Jane', content: 'Great movie' }] },
        similar: { results: [movie(9001), movie(9002)] }
    }).as('movieDetails');

    cy.intercept('GET', 'https://image.tmdb.org/**', { statusCode : 204 });
    cy.intercept('GET', 'https://www.youtube-nocookie.com/embed/**', '<html></html>');
}
// this is a project of mine
it('create and delete an article', () => {
  cy.request({
    url: "https://conduit-api.bondaracademy.com/api/users/login",
    method: "POST",
    body: {
      user: {
        email: "nika@arabuli.com",
        password: "nika123",
      },
    },
  }).then((response) => {
    expect(response.status).to.equal(200)
    const token = 'Token ' + response.body.user.token

    cy.request({
      url: "https://conduit-api.bondaracademy.com/api/articles/",
      method: "POST",
      body: {
        article: {
          title: "test Cypress 1",
          description: "test 1",
          body: "test1",
          tagList: [],
        },
      },
      headers: { Authorization: token },
    }).then((FetchingslugFromResponse) => {
      expect(FetchingslugFromResponse.status).to.equal(201)
      const slug1 = FetchingslugFromResponse.body.article.slug
      console.log(slug1)

      cy.request({
        url: `https://conduit-api.bondaracademy.com/api/articles/${slug1}`,
        method: 'DELETE',
        headers: { Authorization: token },
      }).then((deleteResponse) => {
        expect(deleteResponse.status).to.equal(204)
      })
    })
  })
})

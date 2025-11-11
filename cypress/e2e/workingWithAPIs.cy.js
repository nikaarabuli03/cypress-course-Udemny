/// <reference types = "cypress" />
import { faker } from '@faker-js/faker';
it("first test", () => {
  cy.intercept("GET", "https://conduit-api.bondaracademy.com/api/tags", {
    fixture: "tags.json",
  });
  cy.intercept("GET", "**/articles*", { fixture: "Articles.json" });

  cy.loginToTheApplication();
});

it("intercept api", () => {
  cy.intercept("GET", "**/articles*", (req) => {
    req.continue((res) => {
      res.body.articles[0].favoritesCount = 9999999;
      res.send(res.body);
    });
  });
  cy.loginToTheApplication();
  cy.get("app-favorite-button").first().should("contain.text", "9999999");
});

it("router matcher", () => {
  cy.intercept({ method: "GET", pathname: "tags" }, { fixture: "tags.json" });
  cy.intercept("GET", "**/articles*", { fixture: "Articles.json" });
  cy.loginToTheApplication();
});

it("wating for api", () => {
  cy.intercept("GET", "**/articles*").as("articleApiCall");
  cy.loginToTheApplication();
  cy.wait("@articleApiCall");
  cy.get("app-article-list")
    .invoke("text")
    .then((allArticleTexts) => {
      expect(allArticleTexts).to.contain("Bondar Academy");
    });
});

it.only("delete article", () => {
   const titleOfTheArticle = faker.person.fullName()
  cy.request({
    url: "https://conduit-api.bondaracademy.com/api/users/login",
    method: "POST",
    body: {
      "user": {
        "email": "nika@arabuli.com",
        "password": "nika123",
      },
    },
  }).then( response => {
    expect(response.status).to.equal(200)
    const token = 'Token ' + response.body.user.token;
    
    cy.request({
      url: "https://conduit-api.bondaracademy.com/api/articles/",
      method: "POST",
      body: {
        "article": {
          "title": titleOfTheArticle,
          "description": faker.person.jobTitle(),
          "body": faker.lorem.paragraph(10),
          "tagList": [],
        }
      },
      headers :{'Authorization': token},
    }).then(response => {
      expect(response.status).to.equal(201);
      expect(response.body.article.title).to.equal(titleOfTheArticle)
    })
  });

  cy.loginToTheApplication()
  cy.contains(titleOfTheArticle).click()
  cy.contains('button', 'Delete Article').click()
  cy.intercept("GET", "**/articles*").as("articleApiCall");
  cy.wait('@articleApiCall')
  cy.get("app-article-list").should('not.contain.text', titleOfTheArticle)
});

/////////////////////////////////
/*
it('e2e API Testing', ()=>{
   cy.get('@token').then( token => {
    cy.request({
      url: "https://conduit-api.bondaracademy.com/api/articles/",
      method: "POST",
      body: {
        "article": {
          "title": "test Cypress API Testing",
          "description": "test 1",
          "body": "test1",
          "tagList": [],
        }
      },
      headers :{'Authorization': 'Token '+  token},
    }).then(response => {
      expect(response.status).to.equal(201);
      expect(response.body.article.title).to.equal('test Cypress API Testing')
    })

    cy.request({
      url: 'https://conduit-api.bondaracademy.com/api/articles?limit=10&offset=0',
      method: 'GET',
      headers :{'Authorization': token}
    }).then( response =>{
      expect(response.status).to.equal(200)
      expect(response.body.articles[0].title).to.equal("test Cypress API Testing")
      const slugID = response.body.articles[0].slug

      cy.request({
        url: `https://conduit-api.bondaracademy.com/api/articles/${slugID}`,
        method: 'DELETE',
        headers :{'Authorization': token} 
      }).then( response =>{
        expect(response.status).to.equal(204)
      })
    })
    cy.request({
      url: 'https://conduit-api.bondaracademy.com/api/articles?limit=10&offset=0',
      method: 'GET',
      headers :{'Authorization': token}
    }).then(response =>{
      expect(response.status).to.equal(200)
      expect(response.body.articles[0].title).to.not.equal("test Cypress API Testing")
    })
  });
})
  */
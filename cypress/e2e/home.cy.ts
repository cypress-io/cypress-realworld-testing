import { isMobile } from "../support/utils"
import coursesJson from "../../data/courses.json"
const { _ } = Cypress

describe("RWT Home", function () {
  beforeEach(function () {
    cy.visit("/")
  })

  it("the course selector renders the correct lessons for each course", function () {
    const courses = Object.keys(coursesJson)

    _.each(courses, (course, index) => {
      const lessons = coursesJson[course].lessons

      if (isMobile()) {
        cy.get(`[data-test=mobile-course-${index}]`).click()
      } else {
        cy.get(`[data-test=course-${index}]`).click()
      }

      cy.get("[data-test=course-progress]").each(() => {
        _.each(lessons, (lesson, index) => {
          const lessonTitle = lessons[index].title
          cy.get(`[data-test=lesson-${index}]`).contains(lessonTitle)
        })
      })
    })
  })

  _.each(
    [
      [375, 667],
      [1280, 800],
    ],
    ([width, height]) => {
      it(`Start Learning scrolls to the courses at ${width}px wide`, function () {
        cy.viewport(width, height)
        cy.contains("a", "Start Learning").click()
        cy.location("hash").should("eq", "#courses")
        cy.window().its("scrollY").should("be.greaterThan", 0)
        cy.get("#courses h3:visible").should("have.text", "Courses")
      })
    }
  )
})

export {}

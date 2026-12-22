describe('Embed Lean', () => {
  const field = 'textarea[aria-label="Embed HTML"]'

  function openEmbed() {
    cy.get('.dropdown>.nav-link>.fa-bars').click()
    cy.contains('.nav-link', 'Embed').click()
    cy.get(field).should('be.visible')
  }

  it('copies one iframe with the selected project and intact Lean source', () => {
    const code = 'def f : ℕ → ℕ := id\n-- & # + " </iframe><b> %'
    cy.visit('/?theme=dark#project=Stable&code=' + encodeURIComponent(code))
    cy.window().then((win) => {
      Object.defineProperty(win.navigator, 'clipboard', {
        value: { writeText: cy.stub().as('write').resolves() },
      })
    })
    openEmbed()
    cy.get(field).then(($field) => {
      const html = String($field.val())
      const template = document.createElement('template')
      template.innerHTML = html
      expect(template.content.childElementCount).to.equal(1)
      const frame = template.content.querySelector('iframe')!
      const url = new URL(frame.src)
      cy.location('origin').should('eq', url.origin)
      expect(url.searchParams.get('mobile')).to.equal('true')
      expect(url.searchParams.has('theme')).to.equal(false)
      const args = new URLSearchParams(url.hash.slice(1))
      expect(args.get('project')).to.equal('Stable')
      expect(args.get('code')).to.equal(code)
      cy.contains('button', 'Copy HTML').click()
      cy.get('@write').should('have.been.calledOnceWith', html)
      cy.contains('HTML copied.').should('be.visible')
    })
  })

  it('uses the latest edits and selects the HTML if copying is blocked', () => {
    cy.visit('/#project=Stable')
    cy.window().then((win) => {
      Object.defineProperty(win.navigator, 'clipboard', {
        value: { writeText: cy.stub().rejects() },
      })
    })
    cy.get('div.view-lines').type('def value := 7')
    openEmbed()
    cy.contains('button', 'Copy HTML').click()
    cy.contains('Copy the selected HTML manually.').should('be.visible')
    cy.get<HTMLTextAreaElement>(field).should(($field) => {
      const area = $field[0]
      expect(area.value).to.contain(encodeURIComponent('def value := 7'))
      expect(area.selectionStart).to.equal(0)
      expect(area.selectionEnd).to.equal(area.value.length)
    })
    cy.get('.modal-close').click()
    cy.get(field).should('not.exist')
    cy.get('div.view-lines').type('{selectAll}{backspace}')
    openEmbed()
    cy.get(field)
      .should('not.have.value', '')
      .invoke('val')
      .should('not.contain', 'value')
  })
})

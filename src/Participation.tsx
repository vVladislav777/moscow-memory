import { useRef, useState } from 'react'
import { questions } from './data/quiz'
import { Icon, LinkOut, SectionHeading } from './ui'

export function Quiz() {
  const [index, setIndex] = useState(0)
  const [choice, setChoice] = useState<number | null>(null)
  const [answers, setAnswers] = useState<number[]>([])
  const [finished, setFinished] = useState(false)
  const heading = useRef<HTMLHeadingElement>(null)
  const nextButton = useRef<HTMLButtonElement>(null)
  const question = questions[index]
  const answered = answers.length > index
  const score = answers.filter((answer, i) => answer === questions[i].correct).length

  function advance() {
    if (index === questions.length - 1) setFinished(true)
    else { setIndex(index + 1); setChoice(null) }
    requestAnimationFrame(() => heading.current?.focus())
  }
  function restart() {
    setIndex(0)
    setAnswers([])
    setChoice(null)
    setFinished(false)
    requestAnimationFrame(() => heading.current?.focus())
  }

  return <section className="section quiz dark" id="quiz" tabIndex={-1}>
    <div className="wrap">
      <SectionHeading chapter="После экскурсии" title="Проверка знаний">Десять вопросов по выставке. После каждого ответа можно прочитать объяснение и открыть источник.</SectionHeading>
      <div className="quiz-body">
        {finished ? <div className="quiz-result">
          <p className="overline">Итоговый результат</p>
          <h3 ref={heading} tabIndex={-1}>{score} из {questions.length}</h3>
          <p>Верных ответов</p>
          <details className="quiz-review"><summary>Посмотреть все ответы</summary>
            <ol>{questions.map((item, i) => <li key={item.text}><strong>{item.text}</strong><p>Твой ответ — {item.options[answers[i]]}. Верный ответ — {item.options[item.correct]}.</p><p>{item.explanation}</p><LinkOut source={item.source} /></li>)}</ol>
          </details>
          <button className="button primary" onClick={restart}>Пройти ещё раз</button>
        </div> : <>
          <div className="quiz-progress"><span>Вопрос {index + 1} из {questions.length}</span><progress max={questions.length} value={index + Number(answered)} aria-label="Количество отвеченных вопросов" /></div>
          <h3 id="quiz-question" ref={heading} tabIndex={-1}>{question.text}</h3>
          <form onSubmit={(event) => {
            event.preventDefault()
            if (choice !== null && !answered) {
              setAnswers([...answers, choice])
              requestAnimationFrame(() => nextButton.current?.focus({ preventScroll: true }))
            }
          }}>
            <div className="quiz-options" role="radiogroup" aria-labelledby="quiz-question">
              {question.options.map((option, i) => <label key={option} className={[
                answered && i === question.correct && 'correct',
                answered && i === choice && i !== question.correct && 'incorrect',
              ].filter(Boolean).join(' ')}>
                <input type="radio" name="answer" checked={choice === i} onChange={() => setChoice(i)} disabled={answered} />
                <span>{option}</span>
                {answered && i === question.correct && <Icon name="check" />}
              </label>)}
            </div>
            {answered && <div className="quiz-feedback" role="status"><strong>{choice === question.correct ? 'Верно' : 'Правильный ответ — ' + question.options[question.correct]}</strong><p>{question.explanation}</p><LinkOut source={question.source}>Источник</LinkOut></div>}
            {answered
              ? <button ref={nextButton} className="button primary" type="button" onClick={advance}>{index === questions.length - 1 ? 'Показать результат' : 'Следующий вопрос'} <Icon name="chevron" /></button>
              : <button className="button primary" type="submit" disabled={choice === null}>Проверить ответ <Icon name="check" /></button>}
          </form>
        </>}
      </div>
    </div>
  </section>
}

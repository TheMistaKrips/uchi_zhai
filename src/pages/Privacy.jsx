import { useContent } from '../data/ContentContext'

// Шаблон политики. Текст нужно согласовать с владельцем (ИП) перед запуском.
export default function Privacy() {
  const { footer, contacts } = useContent()
  return (
    <main className="min-h-screen bg-white">
      <div className="container-x max-w-[860px] py-12 md:py-20">
        <a href="/" className="font-bold text-brand">← На главную</a>
        <h1 className="font-display mt-6 text-[32px] md:text-[48px]">Политика обработки персональных данных</h1>
        <div className="mt-6 flex flex-col gap-4 text-[17px] leading-relaxed text-body">
          <p>Оператор персональных данных: {footer.copyright.replace('Все права защищены, ', '')}. Адрес: {contacts.address}.</p>
          <p>Через формы на сайте мы получаем имя родителя, номер телефона, возраст ребёнка и выбранное занятие. Эти данные нужны только для того, чтобы связаться с вами и записать ребёнка на занятие.</p>
          <p>Мы не передаём данные третьим лицам, кроме случаев, предусмотренных законом. Вы можете отозвать согласие, позвонив по телефону {contacts.phones[0].value}.</p>
          <p className="rounded-2xl bg-cloud p-4 text-[15px] text-muted">Полный текст политики будет размещён перед запуском сайта.</p>
        </div>
      </div>
    </main>
  )
}

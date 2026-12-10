import { pageUser } from "@/lib/page";
import Shell from "@/components/Shell";
import Manager from "@/components/Manager";
export default async function Page() {
  await pageUser("RESPONSIBLE");
  return (<Shell><h1 className="mb-5 text-3xl font-extrabold">Minhas crianças</h1>
    <Manager endpoint="/api/children" show={["name", "birthDate", "notes"]} labels={{ birthDate: "Nascimento", notes: "Informações" }} deletable submitLabel="Cadastrar criança"
      empty="Nenhuma criança cadastrada." links={[{ label: "Acompanhamento", href: "/painel/crianca/{id}" }, { label: "Área infantil", href: "/crianca/{id}" }]}
      fields={[{ name: "name", label: "Nome", required: true }, { name: "birthDate", label: "Data de nascimento", type: "date", required: true }, { name: "notes", label: "Informações relevantes", type: "textarea" }, { name: "commPrefs", label: "Preferências de comunicação" }, { name: "routinePrefs", label: "Preferências de rotina" }, { name: "legalConsent", label: "Declaro ser o responsável legal por esta criança e autorizo o tratamento dos dados para as finalidades da plataforma.", type: "checkbox" }]} />
  </Shell>);
}

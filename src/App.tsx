import { useEffect, useState } from "react";
import TodoItem from "./TodoItem";
import { Construction } from "lucide-react";

type Priority = "Urgente" | "Moyenne" | "Basse"

type Todo = {
  id: number;
  text: string;
  priority: Priority
}

function App() {

  const [input, setInput] = useState<string>("")
  const [priority, setPriority] = useState<Priority>("Moyenne")

  const savedTodos = localStorage.getItem("todos")
  const initialTodos = savedTodos ? JSON.parse(savedTodos) : []
  const [todos, setTodos] = useState<Todo[]>(initialTodos)
  // Définir le filtre qu'on applique actuellement, à l'instant T (exemple : le filtre Tous ou Moyenne). Par défaut la liste affichée sera avec le filtre "Tous"
  const [filter, setFilter] = useState<Priority | "Tous">("Tous")

  useEffect(() => {
    localStorage.setItem("todos", JSON.stringify(todos))
  }, [todos])

  function addTodo() {
    if (input.trim() == "") {
      return
    }

    const newTodo: Todo = {
      id: Date.now(),
      text: input.trim(),
      priority: priority
    }

    const newTodos = [newTodo, ...todos]
    setTodos(newTodos)
    setInput("")
    setPriority("Moyenne")
    console.log(newTodos)
  }

  let filteredTodos: Todo[] = []

  // todos = tableau dans le local storage
  if (filter === "Tous") {
    filteredTodos = todos
  } else {
    // Pour chaque todo, il va retenir chaque todo où la priorité est égale au filtre choisir
    filteredTodos = todos.filter((todo) => todo.priority === filter)
  }

  // Compter le nombre de tâches urgentes : tableau todos, pour chaque tâche t = fait une comparaison pour savoir si la priorité est égale à urgente, si oui, il le compte
  // Le nombre de toutes les tâches urgentes :
  const urgentCount = todos.filter((t) => t.priority === "Urgente").length
  // Le nombre de toutes les tâches moyennes :
  const mediumCount = todos.filter((t) => t.priority === "Moyenne").length
  // Le nombre de toutes les tâches basses :
  const lowCount = todos.filter((t) => t.priority === "Basse").length
  // Le nombre de toutes les tâches :
  const totalCount = todos.length


  // FONCTION SUPPRESSION
  // Création d'un nouveau tableau newTodos à base de todos où on filtre tous les todos qui ont un id différent qu'on reçoit dans deleteTodo(id: number)
  // Le setTodos change : sa nouvelle valeur est newTodos. Il supprime alors le todo qu'on ne veut pas.
  function deleteTodo(id: number) {
    const newTodos = todos.filter((todo) => todo.id !== id)
    setTodos(newTodos)
  }

  // Sélection des tâches pour les valider
  // useState<Set> type number : en défaut new Set() qui est vide. C'est une collection qui contient des éléments uniques. On peut mettre que des numbers dans ce tableau/collection Set
  // Intérêt d'utiliser une collection : pouvoir utiliser des fonctions prédéfinies et qui font des actions très précises.
  const [selectedTodos, setSelectedTodos] = useState<Set<number>>(new Set())

  // onChange = met à jour la nouvelle valeur. Prend en argument l'id de l'élément qui a été sélectionné. Permet de checker ou non la checkbox, afin de la sélection ou la déselectionner.
  // newSelected : nouvelle tâche sélectionnée, création d'une nouvelle collection avec le selectedTodos (la collection de départ).
  // si ce nouvel élément sélectionné contient l'id = on le supprime avec .delete(id).
  // sinon : ajouter l'id si l'user n'a cliqué qu'une seule fois (box checkée).
  function toggleSelectTodo(id: number) {
    const newSelected = new Set(selectedTodos)
    if (newSelected.has(id)) {
      newSelected.delete(id)
    } else {
      newSelected.add(id)
    }
    // remet à jour la collection
    setSelectedTodos(newSelected)
  }

  // Activer bouton Finir la sélection
  // Création d'une nouvelle liste de todos. Filtrer dans le tableau initial todos et prendre chaque todo, et pour chaque todo, vérifier si selectedTodos.has (la collection), est-ce qu'on a le todo.id sélectionné ? Si oui : retourné false. Sinon : retourné true.
  function finishSelected() {
    const newTodos = todos.filter((todo) => {
      if (selectedTodos.has(todo.id)) {
        // Le false permet d'enlever les tâches sélectionnées
        return false
      } else {
        return true
      }
    })

    //remettre à jour le tableau todo
    setTodos(newTodos)
    setSelectedTodos(new Set())
  }



  return (
    <div className="flex justify-center">
      <div className="w-2/3 flex flex-col gap-4 my-15 bg-base-300 p-5 rounded-2xl">
        {/* FORMULAIRE */}
        <div className="flex gap-4">
          <input
            type="text"
            className="input w-full"
            placeholder="Ajouter une tâche..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <select
            className="select w-full"
            value={priority}
            onChange={(e) => setPriority(e.target.value as Priority)}
          >
            <option value="Urgente">Urgente</option>
            <option value="Moyenne">Moyenne</option>
            <option value="Basse">Basse</option>
          </select>
          <button onClick={addTodo} className="btn btn-primary">
            Ajouter
          </button>
        </div>

        {/* FILTRE ET LISTE DES TACHES */}
        <div className="space-y-2 flex-1 h-fit">

          <div className="flex items-center justify-between">

            <div className="flex flex-wrap gap-4">

              {/* ----- BOUTON TOUS */}
              <button
                className={`btn btn-soft ${filter === "Tous" ? "btn-primary" : ""}`}
                onClick={() => setFilter("Tous")}
              >
                {/* Affiche le nombre de tâches total entre parenthèses */}
                Tous ({totalCount})
              </button>

              {/* ----- BOUTON URGENTE */}
              <button
                className={`btn btn-soft ${filter === "Urgente" ? "btn-primary" : ""}`}
                onClick={() => setFilter("Urgente")}
              >
                Urgente ({urgentCount})
              </button>

              {/* ----- BOUTON MOYENNE */}
              <button
                className={`btn btn-soft ${filter === "Moyenne" ? "btn-primary" : ""}`}
                onClick={() => setFilter("Moyenne")}
              >
                Moyenne ({mediumCount})
              </button>

              {/* ----- BOUTON BASSE */}
              <button
                className={`btn btn-soft ${filter === "Basse" ? "btn-primary" : ""}`}
                onClick={() => setFilter("Basse")}
              >
                Basse ({lowCount})
              </button>
            </div>


            {/* ----- BOUTON FINIR LA SELECTION */}
            <button
              onClick={finishSelected}
              className="btn btn-primary"
              disabled={selectedTodos.size == 0}
            >
              Finir la sélection ({selectedTodos.size})
            </button>

          </div>



          {/* LISTE en JavaScript */}
          {filteredTodos.length > 0 ? (
            <ul className="divide-y divide-primary/20">
              {/* map permet d'itérer dans le tableau : fait une action précise pour chaque élément du tableau. Une key est obligatoire dans un .map */}
              {filteredTodos.map((todo) => (
                <li key={todo.id}>
                  {/* Il faut lui passer le props, l'argument qu'on lui a promis : on lui donne un todo + le todo qu'on reçoit lors de l'itération .map((todo)).
                  Fonction anonyme pour lui passer la fonction deleteTodo pour la suppression. Besoin de lui passer l'argument todo.id (id: number). + isSelected. selectedTodos.has = s'applique à une collection, variable qui permet de tester si un élément se trouve dans la collection selectedTodos. Retourne true. */}
                  <TodoItem
                    todo={todo}
                    isSelected={selectedTodos.has(todo.id)}
                    onDelete={() => deleteTodo(todo.id)}
                    onToggleSelect={toggleSelectTodo}
                  />
                </li>
              ))}
            </ul>
          ) : (
            <div className="flex justify-center items-center flex-col p-5">
              <div>
                {/* Message quand il n'y a aucune tâche */}
                <Construction strokeWidth={1} className="w-40 h-40 text-primary" />
              </div>
              <p className="text-sm">Aucune tâche pour ce filtre</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default App

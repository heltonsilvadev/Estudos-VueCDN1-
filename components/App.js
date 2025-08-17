// Importa dependências: componente TaskItem e funções da Composition API.
import TaskItem from './TaskItem.js';

const { ref, computed, watch, onMounted, onBeforeUnmount } = Vue;

// Componente principal da aplicação de lista de tarefas.
export default {
  // Registra o componente TaskItem for use in the template.
  components: {
    TaskItem,
  },
  
  /**
   * setup() é o ponto de entrada da Composition API.
   * Aqui declaramos o estado reativo, a lógica e as funções do componente.
   */
  setup() {

    // --- ESTADO REATIVO ---
    // 'ref()' cria uma referência reativa, que o Vue monitora para atualizações na UI.

    /** @type {import('vue').Ref<Array<object>>} */
    const tasks = ref([]); // Lista reativa de tarefas.

    /** @type {import('vue').Ref<string>} */
    const newTaskText = ref(''); // Texto da nova tarefa, vinculado ao input com v-model.

    /** @type {import('vue').Ref<boolean>} */
    const isDarkMode = ref(false); // Controla o estado do tema (claro/escuro).

    /** @type {import('vue').Ref<string>} */
    const currentTime = ref(''); // Hora atual formatada para o relógio.

    /** @type {import('vue').Ref<number|null>} */
    const clockInterval = ref(null); // ID do intervalo do relógio para poder limpá-lo.


    // --- PROPRIEDADES COMPUTADAS ---
    // Derivam valor de um estado reativo e são cacheadas até que suas dependências mudem.

    /**
     * Retorna o texto para o botão de tema com base no estado de `isDarkMode`.
     * @returns {string} 'Modo Claro' ou 'Dark Mode'.
     */
    const themeButtonText = computed(() => {
      return isDarkMode.value ? 'Modo Claro' : 'Dark Mode';
    });


    // --- PERSISTÊNCIA (localStorage) ---
    // Funções para salvar e carregar o estado da aplicação no navegador.

    /**
     * Salva a lista de tarefas atual no localStorage.
     */
    const saveTasks = () => {
      localStorage.setItem('tasks', JSON.stringify(tasks.value));
    };

    /**
     * Salva a preferência de tema no localStorage.
     */
    const saveTheme = () => {
      localStorage.setItem('theme', isDarkMode.value ? 'dark' : 'light');
    };


    // --- MANIPULAÇÃO DE TAREFAS ---

    /**
     * Adiciona uma nova tarefa à lista.
     */
    const addTask = () => {
      const text = newTaskText.value.trim();
      if (text === '') return; // Impede tarefas vazias.

      // Cria um novo objeto de tarefa.
      const newTask = {
        id: Date.now(),
        text: text,
        completed: false,
        editing: false,
      };

      tasks.value.unshift(newTask); // Adiciona no início para a nova tarefa aparecer no topo.
      newTaskText.value = '';
      saveTasks();
    };

    /**
     * Remove uma tarefa da lista pela sua ID.
     * @param {number} taskId - A ID da tarefa a ser eliminada.
     */
    const deleteTask = (taskId) => {
      tasks.value = tasks.value.filter(task => task.id !== taskId);
      saveTasks();
    };

    /**
     * Alterna o estado 'completed' de uma tarefa.
     * @param {object} task - O objeto da tarefa a ser modificado.
     */
    const toggleTaskCompleted = (task) => {
      if (task.editing) return; // Previne a alteração do estado durante a edição.
      task.completed = !task.completed;
      saveTasks();
    };
    
    /**
     * Salva o texto atualizado de uma tarefa vindo do evento 'save' de TaskItem.
     * @param {object} taskToSave - A tarefa com o texto atualizado.
     */
    const handleSave = (taskToSave) => {
      const task = tasks.value.find(t => t.id === taskToSave.id);
      if (task) {
        task.text = taskToSave.text;
        task.editing = false;
        saveTasks();
      }
    };


    // --- TEMA E RELÓGIO --

    /**
     * Alterna o tema entre claro e escuro.
     */
    const toggleTheme = () => {
      isDarkMode.value = !isDarkMode.value;
      saveTheme();
    };
    
    /**
     * Atualiza o relógio com a hora atual.
     */
    const updateClock = () => {
      const now = new Date();
      const hours = String(now.getHours()).padStart(2, '0');
      const minutes = String(now.getMinutes()).padStart(2, '0');
      const seconds = String(now.getSeconds()).padStart(2, '0');
      currentTime.value = `${hours}:${minutes}:${seconds}`;
    };


    // --- CICLO DE VIDA E CARREGAMENTO INICIAL ---

    /**
     * Carrega o estado salvo (tarefas e tema) do localStorage.
     */
    const loadState = () => {
      const savedTheme = localStorage.getItem('theme');
      isDarkMode.value = savedTheme === 'dark';

      const savedTasks = localStorage.getItem('tasks');
      if (savedTasks) {
        try {
          // Garante que o estado de 'editing' seja sempre falso ao carregar.
          tasks.value = JSON.parse(savedTasks).map(task => ({ ...task, editing: false }));
        } catch (e) {
          console.error("Erro ao carregar tarefas do localStorage:", e);
          tasks.value = []; // Em caso de erro, começa com uma lista vazia.
        }
      }
    };

    // --- WATCHERS ---
    // Observam uma fonte reativa e executam uma função quando o valor muda.
    // Útil para "efeitos colaterais" (ações que não estão diretamente relacionadas ao render).

    /**
     * Observa `isDarkMode` para aplicar a classe CSS correspondente no <body>.
     */
    watch(isDarkMode, (newVal) => {
      document.body.classList.toggle('dark-mode', newVal);
    });


    // --- HOOKS DE CICLO DE VIDA ---
    // Funções executadas em momentos específicos da vida do componente.

    /**
     * `onMounted`: Executado após o componente ser montado no DOM.
     * Ideal para carregar dados e iniciar timers.
     */
    onMounted(() => {
      loadState();
      updateClock(); // Executa uma vez para exibição imediata.
      clockInterval.value = setInterval(updateClock, 1000);
    });

    /**
     * `onBeforeUnmount`: Executado antes do componente ser destruído.
     * Essencial para limpar timers e evitar memory leaks.
     */
    onBeforeUnmount(() => {
      clearInterval(clockInterval.value);
    });
    

    // --- EXPOSIÇÃO PARA O TEMPLATE ---
    // Retorna tudo o que precisa ser acessível no template HTML.
    return {
      // Estado
      tasks,
      newTaskText,
      isDarkMode,
      currentTime,
      // Propriedades Computadas
      themeButtonText,
      // Funções
      addTask,
      deleteTask,
      toggleTaskCompleted,
      handleSave,
      toggleTheme,
    };
  },

  // Template HTML do componente, usando diretivas Vue para conectar com a lógica.
  template: `
    <div class="header">
        <h1>Minha Lista de Tarefas</h1>
        <button id="theme-toggle-btn" @click="toggleTheme">
            {{ themeButtonText }}
        </button>
    </div>

    <div class="input-area">
        <form @submit.prevent="addTask">
            <input type="text" id="task-input" placeholder="Adicionar nova tarefa..." v-model="newTaskText">
            <button id="add-task-btn" type="submit">Adicionar</button>
        </form>
    </div>

    <ul id="task-list" v-if="tasks.length > 0">
        <task-item 
            v-for="task in tasks" 
            :key="task.id" 
            :task="task"
            @delete="deleteTask"
            @toggle-complete="toggleTaskCompleted"
            @save="handleSave"
        ></task-item>
    </ul>

    <div class="clock-container">
        <div class="clock-display">
            <svg class="clock-icon" viewBox="0 0 24 24"><path d="M12,20A8,8 0 0,0 20,12A8,8 0 0,0 12,4A8,8 0 0,0 4,12A8,8 0 0,0 12,20M12,2A10,10 0 0,1 22,12A10,10 0 0,1 12,22A10,10 0 0,1 2,12A10,10 0 0,1 12,2M12.5,7V12.25L17,14.92L16.25,16.15L11,13V7H12.5Z"></path></svg>
            <span>{{ currentTime }}</span>
        </div>
    </div>
  `
};
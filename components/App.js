// Importa o componente filho TaskItem e as funções da Composition API do Vue.
import TaskItem from './TaskItem.js';

const { ref, computed, watch, onMounted, onBeforeUnmount } = Vue;

// Define o componente principal da aplicação de lista de tarefas.
export default {
  // Regista os componentes filhos que serão utilizados neste componente.
  components: {
    TaskItem,
  },
  
  /**
   * A função setup() é o coração da Composition API no Vue 3.
   * É aqui que declaramos o estado reativo, as funções e a lógica do componente.
   */
  setup() {

    // --- GERENCIAMENTO DE ESTADO REATIVO ---
    // A função ref() cria uma referência reativa. Qualquer alteração no seu valor
    // irá acionar uma atualização na interface do utilizador (UI).

    /** @type {import('vue').Ref<Array<object>>} */
    const tasks = ref([]); // Armazena a lista de tarefas.

    /** @type {import('vue').Ref<string>} */
    const newTaskText = ref(''); // Vinculado (via v-model) ao campo de input para a nova tarefa.

    /** @type {import('vue').Ref<boolean>} */
    const isDarkMode = ref(false); // Controla o estado do tema (claro/escuro).

    /** @type {import('vue').Ref<string>} */
    const currentTime = ref(''); // Armazena a hora atual formatada para exibição no relógio.

    /** @type {import('vue').Ref<number|null>} */
    const clockInterval = ref(null); // Guarda a referência do `setInterval` para o relógio, para que possamos limpá-lo ao sair.


    // --- PROPRIEDADES COMPUTADAS ---
    // Uma propriedade computada é um valor que deriva de outro estado reativo.
    // É mais eficiente porque só é recalculada quando as suas dependências mudam.

    /**
     * Retorna o texto para o botão de tema com base no estado de `isDarkMode`.
     * @returns {string} 'Modo Claro' ou 'Dark Mode'.
     */
    const themeButtonText = computed(() => {
      return isDarkMode.value ? 'Modo Claro' : 'Dark Mode';
    });


    // --- FUNÇÕES DE PERSISTÊNCIA ---
    // Funções que salvam o estado da aplicação no localStorage do navegador.

    /**
     * Salva a lista de tarefas atual no localStorage.
     * Converte o array de tarefas num formato de string JSON para armazenamento.
     */
    const saveTasks = () => {
      localStorage.setItem('tasks', JSON.stringify(tasks.value));
    };

    /**
     * Salva a preferência de tema (claro ou escuro) no localStorage.
     */
    const saveTheme = () => {
      localStorage.setItem('theme', isDarkMode.value ? 'dark' : 'light');
    };


    // --- FUNÇÕES DE MANIPULAÇÃO DE TAREFAS ---

    /**
     * Adiciona uma nova tarefa à lista.
     */
    const addTask = () => {
      const text = newTaskText.value.trim(); // Remove espaços em branco do início e do fim.
      if (text === '') return; // Impede a adição de tarefas vazias.

      // Cria um novo objeto de tarefa com uma ID única baseada no tempo atual.
      const newTask = {
        id: Date.now(),
        text: text,
        completed: false,
        editing: false, // Inicia a tarefa fora do modo de edição.
      };

      tasks.value.unshift(newTask); // Adiciona a nova tarefa no início do array para aparecer no topo da lista.
      newTaskText.value = ''; // Limpa o campo de input após adicionar a tarefa.
      saveTasks(); // Salva a lista atualizada no localStorage.
    };

    /**
     * Remove uma tarefa da lista com base na sua ID.
     * @param {number} taskId - A ID da tarefa a ser eliminada.
     */
    const deleteTask = (taskId) => {
      // O método filter() cria um novo array com todos os elementos que passam no teste.
      tasks.value = tasks.value.filter(task => task.id !== taskId);
      saveTasks(); // Salva a lista atualizada.
    };

    /**
     * Alterna o estado 'completed' de uma tarefa.
     * @param {object} task - O objeto da tarefa a ser modificado.
     */
    const toggleTaskCompleted = (task) => {
      if (task.editing) return; // Impede a alteração do estado enquanto a tarefa está a ser editada.
      task.completed = !task.completed; // Inverte o valor booleano.
      saveTasks(); // Salva a alteração.
    };
    
    /**
     * Lida com o evento 'save' emitido pelo componente filho `TaskItem`.
     * Atualiza o texto de uma tarefa e desativa o modo de edição.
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


    // --- FUNÇÕES DE TEMA E RELÓGIO ---

    /**
     * Alterna o estado do tema entre claro e escuro.
     */
    const toggleTheme = () => {
      isDarkMode.value = !isDarkMode.value;
      saveTheme(); // Salva a nova preferência de tema.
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


    // --- CARREGAMENTO DE ESTADO E CICLO DE VIDA ---

    /**
     * Carrega o estado salvo (tarefas e tema) do localStorage quando a aplicação inicia.
     */
    const loadState = () => {
      // Carrega o tema
      const savedTheme = localStorage.getItem('theme');
      isDarkMode.value = savedTheme === 'dark';

      // Carrega as tarefas
      const savedTasks = localStorage.getItem('tasks');
      if (savedTasks) {
        try {
          // Garante que o estado de 'editing' seja falso ao carregar.
          tasks.value = JSON.parse(savedTasks).map(task => ({ ...task, editing: false }));
        } catch (e) {
          console.error("Erro ao carregar tarefas do localStorage:", e);
          tasks.value = []; // Em caso de erro, inicia com uma lista vazia.
        }
      }
    };

    // --- OBSERVADORES (WATCHERS) ---
    // Um 'watcher' observa uma fonte de dados reativa e executa uma função
    // sempre que o valor dessa fonte muda. É útil para executar "efeitos colaterais".

    /**
     * Observa a mudança em `isDarkMode` para aplicar/remover a classe CSS no body.
     * Este é o "efeito colateral" de mudar o tema.
     */
    watch(isDarkMode, (newVal) => {
      if (newVal) {
        document.body.classList.add('dark-mode');
      } else {
        document.body.classList.remove('dark-mode');
      }
    });


    // --- HOOKS DE CICLO DE VIDA ---
    // Funções que são executadas em momentos específicos da "vida" do componente.

    /**
     * O hook `onMounted` é executado depois de o componente ser inserido na DOM.
     * É o local ideal para carregar dados iniciais e configurar timers ou eventos.
     */
    onMounted(() => {
      loadState(); // Carrega as tarefas e o tema salvos.
      updateClock(); // Executa o relógio uma vez para não haver atraso.
      clockInterval.value = setInterval(updateClock, 1000); // Inicia o relógio para atualizar a cada segundo.
    });

    /**
     * O hook `onBeforeUnmount` é executado imediatamente antes de o componente ser destruído.
     * É crucial para limpar timers, intervalos ou eventos para evitar fugas de memória.
     */
    onBeforeUnmount(() => {
      clearInterval(clockInterval.value); // Limpa o intervalo do relógio.
    });
    

    // --- RETORNO ---
    // Tudo o que é retornado aqui fica disponível para o template do componente.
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

  // O template define a estrutura HTML do componente.
  // As diretivas do Vue (v-for, @click, v-model, etc.) conectam esta estrutura
  // à lógica definida na função setup().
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
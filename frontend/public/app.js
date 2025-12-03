// ВРЕМЕННО: Используем статические данные из папки assets для демонстрации
// Вместо загрузки из БД через API

// Статический массив изображений из папки assets
const staticImages = [
    {
        id: 1,
        title: 'Черный кот с рыбкой',
        author: 'Фотограф',
        category: 'животные',
        file_url: 'assets/1. Черный кот с рыбкой.jpg',
        description: 'Черный кот с рыбкой'
    },
    {
        id: 2,
        title: 'Хаски',
        author: 'Фотограф',
        category: 'животные',
        file_url: 'assets/2. Хаски.jpg',
        description: 'Хаски'
    },
    {
        id: 3,
        title: 'Леопард',
        author: 'Фотограф',
        category: 'животные',
        file_url: 'assets/3. Леопард.jpg',
        description: 'Леопард'
    }
];

// Локальное хранилище для добавленных изображений (в памяти)
let localImages = [...staticImages];

function showToast(message, type = 'info') {
    const toast = document.getElementById('toast');
    if (!toast) return;
    
    toast.textContent = message;
    toast.className = `toast show ${type}`;
    
    setTimeout(() => {
        toast.className = 'toast';
    }, 3000);
}

document.addEventListener('DOMContentLoaded', () => {
    const uploadForm = document.getElementById('upload-form');
    const gallery = document.getElementById('gallery');
    const modal = document.getElementById('metadata-modal');
    const modalClose = document.querySelector('.modal-close');

    if (!uploadForm || !gallery) {
        return;
    }

    modalClose.addEventListener('click', () => {
        modal.classList.remove('show');
    });

    window.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.classList.remove('show');
        }
    });

    // ВРЕМЕННО: Локальная загрузка (создает превью из файла, но не сохраняет на сервер)
    uploadForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        const formData = new FormData(uploadForm);
        const fileInput = uploadForm.querySelector('#image-file');
        const file = fileInput.files[0];

        if (!file) {
            showToast('Выберите файл для загрузки', 'error');
            return;
        }

        try {
            showToast('Загрузка изображения...', 'info');
            
            // Создаем локальный URL для превью
            const fileUrl = URL.createObjectURL(file);
            const title = formData.get('title') || file.name.replace(/\.[^.]+$/, '');
            const author = formData.get('author') || 'Неизвестен';
            const category = formData.get('category') || 'без категории';

            // Добавляем в локальный массив
            const newImage = {
                id: Date.now(), // Временный ID
                title: title,
                author: author,
                category: category,
                file_url: fileUrl,
                description: formData.get('description') || ''
            };

            localImages.push(newImage);
            
            showToast('Изображение успешно загружено! (локально)', 'success');
            uploadForm.reset();
            await loadImages();
        } catch (error) {
            console.error(error);
            showToast('Ошибка: ' + error.message, 'error');
        }
    });

    gallery.addEventListener('click', async (e) => {
        const deleteBtn = e.target.closest('.delete-button');
        if (deleteBtn) {
            const id = parseInt(deleteBtn.getAttribute('data-id'));
            if (!id) return;
            if (!confirm('Удалить изображение?')) return;
            
            try {
                showToast('Удаление...', 'info');
                
                // Удаляем из локального массива
                localImages = localImages.filter(img => img.id !== id);
                
                showToast('Изображение удалено', 'success');
                await loadImages();
            } catch (err) {
                showToast('Не удалось удалить: ' + err.message, 'error');
            }
            return;
        }

        const infoBtn = e.target.closest('.info-button');
        if (infoBtn) {
            const title = infoBtn.getAttribute('data-title');
            const author = infoBtn.getAttribute('data-author');
            const category = infoBtn.getAttribute('data-category');
            
            document.getElementById('modal-title').textContent = title || 'Без названия';
            document.getElementById('modal-author').textContent = author || 'Неизвестен';
            document.getElementById('modal-category').textContent = category || 'Без категории';
            
            modal.classList.add('show');
            return;
        }
    });

    function renderGallery(items) {
        gallery.innerHTML = '';
        items.forEach((image) => {
            const wrapper = document.createElement('div');
            wrapper.className = 'gallery-item';

            const link = document.createElement('a');
            link.href = image.file_url;
            link.dataset.src = image.file_url;

            const img = document.createElement('img');
            img.src = image.file_url;
            img.alt = image.title || '';
            link.appendChild(img);

            const infoBtn = document.createElement('button');
            infoBtn.className = 'info-button';
            infoBtn.textContent = 'Инфо';
            infoBtn.setAttribute('data-title', image.title || '');
            infoBtn.setAttribute('data-author', image.author || '');
            infoBtn.setAttribute('data-category', image.category || '');

            const del = document.createElement('button');
            del.className = 'delete-button';
            del.textContent = 'Удалить';
            del.setAttribute('data-id', image.id);

            wrapper.appendChild(link);
            wrapper.appendChild(infoBtn);
            wrapper.appendChild(del);
            gallery.appendChild(wrapper);
        });

        if (typeof lightGallery === 'function') {
            lightGallery(gallery, { selector: 'a' });
        }
    }

    // ВРЕМЕННО: Загружаем изображения из локального массива вместо API
    async function loadImages() {
        try {
            // Используем локальный массив вместо API запроса
            renderGallery(localImages);
        } catch (error) {
            console.error('Ошибка загрузки изображений:', error);
            showToast('Ошибка загрузки изображений', 'error');
        }
    }

    loadImages();
});
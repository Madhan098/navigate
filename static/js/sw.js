// Service Worker for NAVIGATE.AI PWA
const CACHE_NAME = 'navigateai-v1.0.0';
const urlsToCache = [
    '/',
    '/onboarding',
    '/skills-input',
    '/dashboard',
    '/recommendations',
    '/static/css/main.css',
    '/static/css/components.css',
    '/static/css/responsive.css',
    '/static/js/app.js',
    '/static/js/voice-recorder.js',
    '/static/js/skill-translator.js',
    '/static/js/chart-utils.js',
    '/static/js/language-handler.js',
    // External CDN resources
    'https://cdn.jsdelivr.net/npm/chart.js',
    'https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css'
];

// Install event - cache resources
self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => {
                console.log('Opened cache');
                return cache.addAll(urlsToCache);
            })
            .catch((error) => {
                console.error('Failed to cache resources:', error);
            })
    );
});

// Fetch event - serve from cache or network
self.addEventListener('fetch', (event) => {
    event.respondWith(
        caches.match(event.request)
            .then((response) => {
                // Return cached version or fetch from network
                if (response) {
                    return response;
                }
                
                return fetch(event.request).then((response) => {
                    // Check if valid response
                    if (!response || response.status !== 200 || response.type !== 'basic') {
                        return response;
                    }
                    
                    // Clone response to cache
                    const responseToCache = response.clone();
                    
                    caches.open(CACHE_NAME)
                        .then((cache) => {
                            cache.put(event.request, responseToCache);
                        });
                    
                    return response;
                });
            })
            .catch(() => {
                // Return offline page for navigation requests
                if (event.request.destination === 'document') {
                    return new Response('NAVIGATE.AI - Offline Mode. Please check your connection.', {\n                        headers: { 'Content-Type': 'text/plain' }\n                    });
                }
            })
    );
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames.map((cacheName) => {
                    if (cacheName !== CACHE_NAME) {
                        console.log('Deleting old cache:', cacheName);
                        return caches.delete(cacheName);
                    }
                })
            );
        })
    );
});

// Background sync for skill data
self.addEventListener('sync', (event) => {
    if (event.tag === 'skillSync') {
        event.waitUntil(syncSkillData());
    }
});

async function syncSkillData() {
    try {
        // Get pending skills from IndexedDB
        const pendingSkills = await getPendingSkills();
        
        for (const skill of pendingSkills) {
            try {
                const response = await fetch('/skills/record', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(skill)
                });
                
                if (response.ok) {
                    await removePendingSkill(skill.id);
                }
            } catch (error) {
                console.error('Failed to sync skill:', error);
            }
        }
    } catch (error) {
        console.error('Background sync failed:', error);
    }
}

// IndexedDB helpers for offline storage
async function getPendingSkills() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open('NavigateAIDB', 1);
        
        request.onerror = () => reject(request.error);
        
        request.onsuccess = () => {
            const db = request.result;
            const transaction = db.transaction(['pendingSkills'], 'readonly');
            const store = transaction.objectStore('pendingSkills');
            const getRequest = store.getAll();
            
            getRequest.onsuccess = () => resolve(getRequest.result);
            getRequest.onerror = () => reject(getRequest.error);
        };
        
        request.onupgradeneeded = (event) => {
            const db = event.target.result;
            if (!db.objectStoreNames.contains('pendingSkills')) {
                db.createObjectStore('pendingSkills', { keyPath: 'id' });
            }
        };
    });
}

async function removePendingSkill(id) {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open('NavigateAIDB', 1);
        
        request.onsuccess = () => {
            const db = request.result;
            const transaction = db.transaction(['pendingSkills'], 'readwrite');
            const store = transaction.objectStore('pendingSkills');
            const deleteRequest = store.delete(id);
            
            deleteRequest.onsuccess = () => resolve();
            deleteRequest.onerror = () => reject(deleteRequest.error);
        };
    });
}

// Push notification handling
self.addEventListener('push', (event) => {
    const options = {
        body: event.data ? event.data.text() : 'New internship matches available!',
        icon: '/static/icons/icon-192x192.png',
        badge: '/static/icons/badge-72x72.png',
        vibrate: [200, 100, 200],
        data: {
            url: '/recommendations'
        },
        actions: [
            {
                action: 'view',
                title: 'View Matches',
                icon: '/static/icons/view-icon.png'
            },
            {
                action: 'dismiss',
                title: 'Dismiss',
                icon: '/static/icons/dismiss-icon.png'
            }
        ]
    };
    
    event.waitUntil(
        self.registration.showNotification('NAVIGATE.AI', options)
    );
});

// Notification click handling
self.addEventListener('notificationclick', (event) => {
    event.notification.close();
    
    const action = event.action;
    const url = event.notification.data.url || '/';
    
    if (action === 'view') {
        event.waitUntil(
            clients.openWindow(url)
        );
    }
});

// Message handling from main thread
self.addEventListener('message', (event) => {
    if (event.data && event.data.type === 'SKIP_WAITING') {
        self.skipWaiting();
    }
});

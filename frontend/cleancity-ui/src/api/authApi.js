// Hardcoded manager details matching seed-data.sql
const DEFAULT_MANAGER = {
  id: 2,
  name: 'Meera Joshi',
  email: 'manager@pune.gov',
  password: 'password',
  role: 'MANAGER',
  phone: '9000000002'
};

// Seed citizen details matching seed-data.sql
const DEFAULT_CITIZEN = {
  id: 1,
  name: 'Aarav Patil',
  email: 'citizen@pune.in',
  password: 'password',
  role: 'CITIZEN',
  phone: '9000000001'
};

function getCitizens() {
  const saved = localStorage.getItem('cleancity-mock-citizens');
  if (!saved) {
    const initial = [DEFAULT_CITIZEN];
    localStorage.setItem('cleancity-mock-citizens', JSON.stringify(initial));
    return initial;
  }
  try {
    return JSON.parse(saved);
  } catch (e) {
    return [DEFAULT_CITIZEN];
  }
}

function saveCitizens(citizens) {
  localStorage.setItem('cleancity-mock-citizens', JSON.stringify(citizens));
}

export const authApi = {
  register: async (payload) => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const citizens = getCitizens();
        
        if (payload.role === 'MANAGER') {
          reject(new Error('Registration is only allowed for Citizens. Only one Manager is supported.'));
          return;
        }

        const emailExists = citizens.some(c => c.email.toLowerCase() === payload.email.toLowerCase()) || 
                            payload.email.toLowerCase() === DEFAULT_MANAGER.email.toLowerCase();
        
        if (emailExists) {
          reject(new Error('Email already exists. Please choose a different email.'));
          return;
        }

        // Attempt to sync the registered user to the backend database if reachable.
        // We use absolute path to ensure CORS and port are handled properly.
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 300);

        fetch('http://localhost:8080/api/auth/register', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          signal: controller.signal,
          body: JSON.stringify({
            name: payload.name,
            email: payload.email,
            password: payload.password,
            phone: payload.phone,
            role: 'CITIZEN'
          })
        })
        .then(async (response) => {
          clearTimeout(timeoutId);
          if (!response.ok) {
            const errText = await response.text();
            throw new Error(errText || 'Backend database registration failed');
          }
          return response.json();
        })
        .then((dbUser) => {
          const newCitizen = {
            id: dbUser.id,
            name: dbUser.name,
            email: dbUser.email,
            password: dbUser.password || payload.password,
            role: 'CITIZEN',
            phone: dbUser.phone
          };
          citizens.push(newCitizen);
          saveCitizens(citizens);
          resolve(newCitizen);
        })
        .catch((err) => {
          clearTimeout(timeoutId);
          // If backend is unreachable or DB throws duplicate, fall back to faked offline ID
          console.warn('Backend registration failed. Falling back to faked offline registration:', err.message);
          const maxId = citizens.reduce((max, c) => Math.max(max, c.id), 1000);
          const newCitizen = {
            id: maxId + 1,
            name: payload.name,
            email: payload.email,
            password: payload.password,
            role: 'CITIZEN',
            phone: payload.phone
          };
          citizens.push(newCitizen);
          saveCitizens(citizens);
          resolve(newCitizen);
        });
      }, 300);
    });
  },

  login: async (payload) => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const { email, password } = payload;
        
        // Check hardcoded Manager credentials
        if (email.toLowerCase() === DEFAULT_MANAGER.email.toLowerCase()) {
          if (password === DEFAULT_MANAGER.password) {
            resolve(DEFAULT_MANAGER);
          } else {
            reject(new Error('Invalid password for Manager Account.'));
          }
          return;
        }

        // Check faked Citizen list
        const citizens = getCitizens();
        const found = citizens.find(c => c.email.toLowerCase() === email.toLowerCase());
        if (found) {
          if (found.password === password) {
            resolve(found);
          } else {
            reject(new Error('Invalid password.'));
          }
        } else {
          reject(new Error('User not found. If you are a new citizen, please Register first.'));
        }
      }, 300);
    });
  },

  me: async (userId) => {
    // Return faked session user from local citizens/manager list
    const citizens = getCitizens();
    const found = citizens.find(c => c.id === Number(userId));
    if (found) return found;
    if (Number(userId) === DEFAULT_MANAGER.id) return DEFAULT_MANAGER;
    throw new Error('User not found');
  }
};

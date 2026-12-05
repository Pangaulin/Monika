class SessionMap {
	constructor() {
		this.activeSessions = new Map();
	}

	/*
	Actually, this class is only useful for stopping the bot from queuing tracks when the user prompted to stop
	We could use functions built-in discord-player for paused or playing status, but atp, we could just use this map
	*/
	createSession(id, state = 'inactive') {
		// Possible states are inactive, paused, playing
		this.activeSessions.set(id, { state: state });
	}

	deleteSession(id) {
		if (this.get(id)) {
			this.activeSessions.delete(id);
		}
	}

	set(id, state) {
		const session = this.get(id);
		if (session) {
			this.activeSessions.set(id, { state: state });
		}
	}

	get(id) {
		return this.activeSessions.get(id);
	}

	getState(id) {
		const session = this.get(id);
		if (session) {
			return session.state;
		}
	}
}

const activeSession = new SessionMap();

module.exports = { activeSession };

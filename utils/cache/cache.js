// A simple LRU cache implementation
class Cache {
	constructor(max) {
		this.cache = new Map();
		this.max_entries = max;
	}

	add(element) {
		// Push the element to the most recent if it already exists
		if (this.cache.has(element[0])) {
			this.remove(element[0]);
		}

		// Takes as key "Artist - Name" and as value "Youtube URL"
		this.cache.set(element[0], element[1]);

		// Deletes the oldest value of the cache
		if (this.cache.size > this.max_entries) {
			this.cache.delete(this.cache.keys().next().value);
		}
	}

	get(element) {
		if (!this.cache.has(element)) {
			return undefined;
		}

		// Push the element to the most recent
		const value = this.cache.get(element);
		this.remove(element);
		this.cache.set(element, value);

		return value;
	}

	remove(element) {
		this.cache.delete(element);
	}

	clear() {
		this.cache.clear();
	}
}

// A shared cache for Monika
const cache = new Cache(100000);

module.exports = { cache };

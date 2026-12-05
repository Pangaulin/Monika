const { spawn } = require('child_process');
const path = require('path');

const python = path.resolve(__dirname, '..', '.venv', 'bin', 'python');
const script = path.join(__dirname, 'services', 'spotify', 'spotify_utils.py');

const PYTHON_TIMEOUT_MS = 60000;

async function pythonWrapper(options, url) {
	return new Promise((resolve, reject) => {
		const child = spawn(python, [script, options, url]);
		let buffer = '';
		let timedOut = false;

		const timeout = setTimeout(() => {
			timedOut = true;
			child.kill('SIGTERM');
			reject(new Error(`Python did not answer within ${PYTHON_TIMEOUT_MS / 1000}s and was killed`));
		}, PYTHON_TIMEOUT_MS);

		child.stdout.on('data', (chunk) => {
			buffer += chunk.toString('utf-8');
		});

		child.stderr.on('data', (chunk) => {
			console.error(`Python stderr: ${chunk.toString('utf-8')}`);
		});

		child.on('error', (err) => {
			clearTimeout(timeout);
			reject(err);
		});

		child.on('close', (exit) => {
			clearTimeout(timeout);

			if (timedOut) {
				return;
			}

			if (exit === 0) {
				try {
					resolve(JSON.parse(buffer));
				}
				catch (err) {
					reject(err);
				}
			}
			else {
				reject(new Error(`Python process exited with code ${exit}`));
			}
		});
	});
}

module.exports = { pythonWrapper };

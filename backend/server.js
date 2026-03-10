const express = require('express');
const cors = require('cors');
const predictRoutes = require('./routes/predict');

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api', predictRoutes);

const PORT = 3001;
app.listen(PORT, () => console.log(`Backend running on port ${PORT}`));

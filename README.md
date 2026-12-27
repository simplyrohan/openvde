<h1 align="center">OpenVDE</h1>
<p align="center">A CAD platform using Python as the storage format.</p>

<img align="center" src="/assets/app.png" style="border-radius: 15px;" height="300px">

<br>

Try it out at: [OpenVDE](https://openvde.simplyrohan.dev) (note it will take a couple minutes to load since it uses the Pyodide runtime)

## Local Setup

Make sure you have pnpm and Python 3.10+ installed. Then install dependencies:
```
pnpm install
pip install -r requirements.txt
```

Run the runtime server
```
python server/server.py
```

And in another terminal:
```
pnpm build
pnpm preview
```

or for development

```
pnpm dev
```

## Features
OpenVDE is still in development, but currently has the following features working
- Extrude, Fillet, and Box tools
- Face and Edge selectors
- Reusable tool definition format
- Validated feature parameters
- Pyodide and native runtimes
- Feature caching (WIP)

## What is OpenVDE
OpenVDE can be thought of as an IDE (Integrated Developement Environment) for CAD. It looks and functions just like a standard CAD software (like OnShape by PTC or Fusion360 by AutoDesk) but internally structures itself into build123d files that can be directly modified and used with Git. Representing parts in text allows for advanced dependency trees between parts and assemblies, seamless collaborative editting, and true parametric modeling.

## License
This repository is licensed under the GNU General Public License V3
```
simplyrohan/openvde - A CAD platform using Python as the storage format
Copyright (C) 2026 simplyrohan

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU General Public License as published by
the Free Software Foundation, either version 3 of the License, or
(at your option) any later version.

This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
GNU General Public License for more details.

You should have received a copy of the GNU General Public License
along with this program.  If not, see <https://www.gnu.org/licenses/>.
```

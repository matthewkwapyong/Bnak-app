class Tricycle {
    #serial_number
    constructor({ name, color, horse_power, transmission_type, max_payload,serial_number }) {
        this.name = name;
        this.color = color;
        this.horse_power = horse_power;
        this.transmission_type = transmission_type;
        this.max_payload = max_payload
        this.#serial_number = serial_number
    }

    display() {
        throw new Error("display method must be implemented by subclass");
    }
    move(distance) {
        throw new Error("move method must be implemented by subclass");
    }
    get_serial_number(){
        return this.#serial_number
    }

}

class Tri_One extends Tricycle {
    constructor(data) {
        super(data)
        this.has_roof = data.has_roof;
    }
    display() {
        console.log(`${this.name} is a ${this.color} tricycle with ${this.horse_power} horsepower and ${this.transmission_type} transmission type and ${this.max_payload} max payload`)
    }
    move(distance) {
        for (let i = 0; i < distance; i++) {
            console.log(`moved ${i} meter`)
        }
    }
}

const myTricycle = new Tri_One({
    name: "Tricycle",
    color: "Red",
    horse_power: 10,
    transmission_type: "Manual",
    max_payload: 40,
    has_roof:true,
    serial_number:"#5j2hj5353"
});

myTricycle.display();
myTricycle.move(5);
console.log(`the serial number for this tricycle is ${myTricycle.get_serial_number()}`)



sys arch
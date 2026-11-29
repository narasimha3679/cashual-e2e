export function randomNumbers(n: number): number {

    const min = 10 ** (n - 1);
    const max = 10 ** n;
    return Math.floor(Math.random() * (max - min)) + min;
}

export function getTimestamp(): number {
    return Date.now();
}
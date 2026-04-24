import {GoogleGenAI} from "@google/genai";
import readlineSync from 'readline-sync';

const History=[];
const ai =new GoogleGenAI({apiKey: "AIzaSyCzIyBfSWj_89Y341W23Dv4wlNN6O_ZbPI"});

function sum({num1,num2}){
    return num1+num2
}

function product({num1,num2}){
    return num1*num2;
}

function prime({num}){
    if(num<2) return false;

    for(let i=2;i*i<=num;i++){
        if(num%i==0) return false;
    }
    return true;
}

async function getCryptoPrice({coin}){
    const response=await fetch(`https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=${coin}`)
    const data =await response.json();

    return data;
}

async function whether({city}){
    const response= await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${"AIzaSyCzIyBfSWj_89Y341W23Dv4wlNN6O_ZbPI"}&units=metric`)
    const data=await response.json();

    return data;
}

const sumDeclaration={
    name:'sum',
    description:"Get the sum of 2 number",
    parameters:{
        type:'OBJECT',
        properties:{
            num1:{
                type:'NUMBER',
                description:"It will be the first number for addition ex: 10"
            },

            num2:{
                type:'NUMBER',
                description:"It will be the second number for additon ex: 13"
            }
        },
        required:['num1','num2']
    }
}

const productDeclaration = {
    name: 'product',
    description:"Get the product of 2 number",
    parameters:{
        type:'OBJECT',
        properties:{
            num1:{
                type:'NUMBER',
                description: 'It will be the first number for product ex:10',
            },
            num2:{
                type:'NUMBER',
                description:"It will the second number for product ex:12",
            }
        },
        required:['num1','num2']
    }
}

const primeDeclaration={
    name:'prime',
    description:"Get the prime number",
    parameters:{
        type:'OBJECT',
        properties:{
            num:{
                type:"NUMBER",
                description:"It will be the number to find the prime number ex:12"
            },
        },
        required:['num']
    }
}

const cryptoDeclaration={
    name:'getCryptoPrice',
    description:"Get the current price of any crypto Currency like bitcoin",
    parameters:{
        type:'OBJECT',
        properties:{
            coin:{
                type:'STRING',
                description:'It will be the crypto currency name,like bitcoins'
            },
        },
        required:['coin']
    }
}

const whetherDeclaration={
    name:'whether',
    description:'Get the current whether of any city like agra',
    parameters:{
        type:'OBJECT',
        properties:{
            city:{
                type:'STRING',
                description:'It will bw the city name like agra'
            },
        },
        required:['city']
    }
}

const availableTools={
    sum:sum,
    product:product,
    prime:prime,
    getCryptoPrice:getCryptoPrice,
    whether:whether,
}

async function runAgent(userProblem){
    History.push({
        role:'user',
        parts:[{text:userProblem}]
    });

    while(true){
        const response=await ai.models.generateContent({
            model:"gemini-2.5-flash",
            contents:History,
            config:{
                SystemInstruction:`You are an AI Agent, You have access of 5 available tools like to
                to find sum of 2 number, get crypto price of any currency and find a number is prime or not
        
                Use these tools whenever required to confirm user query.
                If user ask general question you can answer it directly if you don't need help of these three tools`,
                tools:[{
                    functionDeclarations:[sumDeclaration,productDeclaration,primeDeclaration,cryptoDeclaration,whetherDeclaration]
                }],
            },
        });
        if(response.functionCalls&&response.functionCalls.length>0){
            
            console.log(response.functionCalls[0]);
            const {name,args} = response.functionCalls[0];
        
            const funCall =  availableTools[name];
            const result = await funCall(args);
        
            const functionResponsePart = {
              name: name,
              response: {
                result: result,
              },
            };
           
            // model 
            History.push({
              role: "model",
              parts: [
                {
                  functionCall: response.functionCalls[0],
                },
              ],
            });
        
            // result Ko history daalna
        
            History.push({
              role: "user",
              parts: [
                {
                  functionResponse: functionResponsePart,
                },
              ],
            });
           }
           else{
        
            History.push({
                role:'model',
                parts:[{text:response.text}]
            })
            console.log(response.text);
            break;
           }
        
        
          }
        
        
        
        
        }
        async function main() {
            const userProblem = readlineSync.question("Ask me anything--> ");
            await runAgent(userProblem);
            main();
        }
        main();



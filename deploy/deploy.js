/* AGC Wordle — one-click deploy page.
 * The user deploys from their own MetaMask (phone in-app browser works).
 * This page never holds keys, never auto-deploys: Deploy only enables after
 * a gas preview, and on mainnet only after the explicit confirm checkbox.
 *
 * Bytecode + ABI below are copied VERBATIM from
 * contracts/build/AGCWordle.json (solc 0.8.20, optimizer 200 runs).
 * The constructor takes NO arguments — AGC + Agent ID registry are
 * hardcoded constants in AGCWordle.sol, so no constructor args are sent.
 */
"use strict";

const DEPLOY_BYTECODE = "0x60806040526003600155348015610014575f80fd5b505f80546001600160a01b031916331790556126a1806100335f395ff3fe608060405234801561000f575f80fd5b50600436106101e7575f3560e01c8063735625ee11610109578063c47e2c801161009e578063db74559b1161006e578063db74559b146104e8578063f947812a14610507578063fccc281314610522578063fe8acf991461052b575f80fd5b8063c47e2c801461047b578063cde1d8261461048e578063d62c1164146104be578063dac25378146104e0575f80fd5b80638da5cb5b116100d95780638da5cb5b1461041b57806393d173b21461042d578063a90f8e9a14610440578063c349026314610468575f80fd5b8063735625ee14610396578063841b6ccc146103b857806384a3a0f3146103eb578063887d90d1146103fb575f80fd5b806340911cf21161017f57806354beecf21161014f57806354beecf21461036857806358e6d53c146102335780635af36e3e1461037b5780635c9302c91461038e575f80fd5b806340911cf2146102e957806347f5af8d146102fc5780634dcb25461461032f5780634f975ea21461035f575f80fd5b806323843c81116101ba57806323843c811461028a578063295d1bb61461029b5780632e9c6a4f146102ae57806339ec68a3146102c1575f80fd5b806305d2f171146101eb578063190da595146102335780631ec176711461024b578063214900eb14610260575b5f80fd5b61021e6101f9366004611dcd565b600760209081525f938452604080852082529284528284209052825290205460ff1681565b60405190151581526020015b60405180910390f35b61023d6201518081565b60405190815260200161022a565b61025e610259366004611e47565b61053e565b005b61023d61026e366004611f02565b600860209081525f928352604080842090915290825290205481565b61023d69021e19e0c9bab240000081565b61023d6102a9366004611f02565b610677565b61025e6102bc366004611f22565b6106ad565b6102d46102cf366004611f02565b6107d2565b60405161022a99989796959493929190611fec565b61025e6102f7366004612044565b6108ec565b61021e61030a366004611dcd565b600660209081525f938452604080852082529284528284209052825290205460ff1681565b61023d61033d366004611dcd565b600560209081525f938452604080852082529284528284209052825290205481565b61023d60015481565b61025e610376366004612087565b6109f9565b61025e610389366004611f02565b610b86565b61023d610d78565b61021e6103a436600461214c565b600b6020525f908152604090205460ff1681565b6103d37360b9262456de011f7d15a54cdd8c48baaa8b022f81565b6040516001600160a01b03909116815260200161022a565b61023d681b1ae4d6e2ef50000081565b61040e610409366004611dcd565b610d8b565b60405161022a9190612165565b5f546103d3906001600160a01b031681565b61025e61043b3660046121c5565b610e86565b6103d361044e36600461214c565b60096020525f90815260409020546001600160a01b031681565b61025e610476366004611f02565b610f0b565b61025e610489366004611e47565b6110c4565b61023d61049c366004611dcd565b600460209081525f938452604080852082529284528284209052825290205481565b61021e6104cc36600461214c565b600a6020525f908152604090205460ff1681565b61023d600681565b61023d6104f636600461214c565b600c6020525f908152604090205481565b6103d37363dea5acdbe1f27c968907d08610a5f0a0284ba681565b6103d361dead81565b61025e6105393660046121dc565b6111b1565b5f546001600160a01b03163314610568576040516330cd747160e01b815260040160405180910390fd5b86851415806105775750868314155b806105825750868114155b156105a3576040516001621398b960e31b0319815260040160405180910390fd5b5f5b8781101561066c5761065a8989838181106105c2576105c261226b565b905060200201358888848181106105db576105db61226b565b905060200201358787858181106105f4576105f461226b565b9050602002810190610606919061227f565b8080601f0160208091040260200160405190810160405280939291908181526020018383808284375f9201919091525089925088915087905081811061064e5761064e61226b565b905060200201356109f9565b80610664816122d6565b9150506105a5565b505050505050505050565b5f8281526002602090815260408083208484529091528120600581015460048201546106a391906122ee565b9150505b92915050565b5f546001600160a01b031633146106d7576040516330cd747160e01b815260040160405180910390fd5b600d546001036106fa576040516306fda65d60e31b815260040160405180910390fd5b6001600d55610708856115e3565b82811461072b576040516001621398b960e31b0319815260040160405180910390fd5b5f8681526002602090815260408083208884529091529020600181015460ff1661076857604051632453979b60e21b815260040160405180910390fd5b600781015460ff161561078e576040516308d4975360e11b815260040160405180910390fd5b5f61079d888888888888611608565b60078301805460ff191660011790556006830181905590506107c4888888888888876117ee565b50505f600d55505050505050565b5f8060605f805f805f805f60025f8d81526020019081526020015f205f8c81526020019081526020015f209050805f0154816001015f9054906101000a900460ff16826002018360030154846004015485600501548660060154876007015f9054906101000a900460ff16886008015486805461084e90612301565b80601f016020809104026020016040519081016040528092919081815260200182805461087a90612301565b80156108c55780601f1061089c576101008083540402835291602001916108c5565b820191905f5260205f20905b8154815290600101906020018083116108a857829003601f168201915b50505050509650995099509950995099509950995099509950509295985092959850929598565b5f546001600160a01b03163314610916576040516330cd747160e01b815260040160405180910390fd5b61091f836115e3565b600481108061092e5750600881115b1561094f576040516001621398b960e31b0319815260040160405180910390fd5b5f848152600260209081526040808320868452909152902080541561098757604051630cebf7ad60e41b815260040160405180910390fd5b600181015460ff16156109b0576040516001623bd15f60e21b0319815260040160405180910390fd5b82815560038101829055604051838152849086907fbbb4238d5e4911b99f9e14e99c6bfab1f271a57f179e180a361b61ced3bac2e7906020015b60405180910390a35050505050565b5f546001600160a01b03163314610a23576040516330cd747160e01b815260040160405180910390fd5b610a2c836115e3565b5f84815260026020908152604080832086845290915290208054610a6357604051635780553760e11b815260040160405180910390fd5b600181015460ff1615610a8c576040516001623bd15f60e21b0319815260040160405180910390fd5b62015180610a9b8660016122ee565b610aa59190612339565b421015610ac55760405163c349402d60e01b815260040160405180910390fd5b8060030154835114610aed576040516001621398b960e31b0319815260040160405180910390fd5b8054604051610b029085908590602001612350565b6040516020818303038152906040528051906020012014610b365760405163c684117960e01b815260040160405180910390fd5b6001818101805460ff1916909117905560028101610b5484826123bf565b5083857f58ca43f554fc59b00ca900bfa94c8caa679792066aaf93607ddabe7410ea68ab856040516109ea919061247b565b600d54600103610ba9576040516306fda65d60e31b815260040160405180910390fd5b6001600d55610bb7816115e3565b5f8281526002602090815260408083208484529091529020600181015460ff1615610bf8576040516001623bd15f60e21b0319815260040160405180910390fd5b6201518080610c088560016122ee565b610c129190612339565b610c1c91906122ee565b4211610c3b57604051634a01daaf60e11b815260040160405180910390fd5b5f838152600760209081526040808320858452825280832033845290915290205460ff1615610c7d5760405163542f378d60e11b815260040160405180910390fd5b5f838152600460209081526040808320858452825280832033845290915281205490819003610cbf576040516371d48e5360e01b815260040160405180910390fd5b5f610cd48269021e19e0c9bab2400000612339565b5f86815260076020908152604080832088845282528083203384529091528120805460ff191660011790556004850180549293508392909190610d1890849061248d565b90915550610d2890503382611962565b8385336001600160a01b03167f7602f163f9cd3c891cea700d2243b6a7102008a104ad0770134f61d777661b2d84604051610d6591815260200190565b60405180910390a450505f600d55505050565b5f610d8662015180426124a0565b905090565b5f83815260036020908152604080832085845282528083206001600160a01b03851684528252808320805482518185028101850190935280835260609492939192909184015b82821015610e79578382905f5260205f20018054610dee90612301565b80601f0160208091040260200160405190810160405280929190818152602001828054610e1a90612301565b8015610e655780601f10610e3c57610100808354040283529160200191610e65565b820191905f5260205f20905b815481529060010190602001808311610e4857829003601f168201915b505050505081526020019060010190610dd1565b5050505090509392505050565b5f546001600160a01b03163314610eb0576040516330cd747160e01b815260040160405180910390fd5b805f03610ed057604051632a99269160e01b815260040160405180910390fd5b60018190556040518181527f71779ef037c6bda7f156af7607d2a9e014684c5b0d8baab4a3029aa63af370fd9060200160405180910390a150565b600d54600103610f2e576040516306fda65d60e31b815260040160405180910390fd5b6001600d55610f3c816115e3565b5f8281526002602090815260408083208484529091529020600781015460ff16610f7957604051632382430560e11b815260040160405180910390fd5b5f838152600760209081526040808320858452825280832033845290915290205460ff1615610fbb5760405163542f378d60e11b815260040160405180910390fd5b5f838152600660209081526040808320858452825280832033845290915290205460ff1615610ffd57604051630c8d9eab60e31b815260040160405180910390fd5b5f83815260056020908152604080832085845282528083203384529091528120549081900361103f576040516330c6392160e11b815260040160405180910390fd5b5f8481526006602090815260408083208684528252808320338085529252909120805460ff191660011790556110759082611962565b8284336001600160a01b03167f9cdcf2f7714cca3508c7f0110b04a90a80a3a8dd0e35de99689db74d28c5383e846040516110b291815260200190565b60405180910390a450505f600d555050565b5f546001600160a01b031633146110ee576040516330cd747160e01b815260040160405180910390fd5b86851415806110fd5750868314155b806111085750868114155b15611129576040516001621398b960e31b0319815260040160405180910390fd5b5f5b8781101561066c5761119f8989838181106111485761114861226b565b905060200201358888848181106111615761116161226b565b9050602002013587878581811061117a5761117a61226b565b905060200201358686868181106111935761119361226b565b905060200201356108ec565b806111a9816122d6565b91505061112b565b6040516370a0823160e01b81523360048201527360b9262456de011f7d15a54cdd8c48baaa8b022f906370a0823190602401602060405180830381865afa1580156111fe573d5f803e3d5ffd5b505050506040513d601f19601f8201168201806040525081019061122291906124bf565b5f0361124157604051637508bc2760e11b815260040160405180910390fd5b600d54600103611264576040516306fda65d60e31b815260040160405180910390fd5b6001600d55611272846115e3565b5f858152600260209081526040808320878452909152902080546112a957604051635780553760e11b815260040160405180910390fd5b600381015483146112d0576040516001621398b960e31b0319815260040160405180910390fd5b61130e84848080601f0160208091040260200160405190810160405280939291908181526020018383808284375f92019190915250611a0592505050565b5f8681526004602090815260408083208884528252808320338452909152902054600681106113505760405163da84503d60e01b815260040160405180910390fd5b6113643369021e19e0c9bab2400000611a84565b611381576040516312171d8360e31b815260040160405180910390fd5b5f87815260036020908152604080832089845282528083203384528252822080546001810182559083529120016113b98587836124d6565b506113c58160016122ee565b5f8881526004602090815260408083208a84528252808320338452909152812091909155600883018054600192906113fe9084906122ee565b9250508190555069021e19e0c9bab2400000826004015f82825461142291906122ee565b9091555050335f908152600b60205260409020805460ff19811660011790915560ff161580801561145b57506001600160a01b03841615155b801561147057506001600160a01b0384163314155b801561148b5750335f908152600a602052604090205460ff16155b1561158b57335f908152600a60209081526040808320805460ff191660019081179091556009835281842080546001600160a01b038a166001600160a01b031990911681179091558452600c90925282208054919290916114ed9084906122ee565b90915550505f8881526008602090815260408083208a845290915281208054681b1ae4d6e2ef50000092906115239084906122ee565b9091555061153c905084681b1ae4d6e2ef500000611962565b87336001600160a01b0316856001600160a01b03167fabccca52a83cba7abaf175af556b59fa0898fe99c9b924ea18034908c736a2c78a60405161158291815260200190565b60405180910390a45b8688337fac6fb829fa74a7a2866ed4c1c4a2eefa7bd23326c661c0625739c387a149994989896115bc8860016122ee565b8a6040516115cd9493929190612592565b60405180910390a450505f600d55505050505050565b600154811061160557604051632a99269160e01b815260040160405180910390fd5b50565b5f805b848110156117e3575f8484838181106116265761162661226b565b905060200201359050600181108061163e5750600681115b1561165c5760405163a1a77b6760e01b815260040160405180910390fd5b5f5b8281101561172e578787848181106116785761167861226b565b905060200201602081019061168d919061214c565b6001600160a01b03168888838181106116a8576116a861226b565b90506020020160208101906116bd919061214c565b6001600160a01b03160361171c578787848181106116dd576116dd61226b565b90506020020160208101906116f2919061214c565b60405163ca21681960e01b81526001600160a01b0390911660048201526024015b60405180910390fd5b80611726816122d6565b91505061165e565b5061176189898989868181106117465761174661226b565b905060200201602081019061175b919061214c565b84611b15565b6117b8578686838181106117775761177761226b565b905060200201602081019061178c919061214c565b60405163d8f107a360e01b81526001600160a01b03909116600482015260248101829052604401611713565b6117c381600761248d565b6117cd90846122ee565b92505080806117db906122d6565b91505061160b565b509695505050505050565b5f8781526008602090815260408083208984528252808320548a8452600283528184208a85529092528220600581015460049091015491929161183191906122ee565b90505f606461184183605a612339565b61184b91906124a0565b90505f606461185b846005612339565b61186591906124a0565b90505f61187484848488611cbf565b90505f8981036118ca578390508360025f8f600161189291906122ee565b81526020019081526020015f205f8e81526020019081526020015f206005015f8282546118bf91906122ee565b909155506118da9050565b6118da8d8d8d8d8d8d8a8e611d02565b82156118ec576118ec61dead84611962565b8115611907575f54611907906001600160a01b031683611962565b6040805185815260208101859052908101839052606081018290528c908e907ffcd64bca921ddaf90fc0ead358b93753a967d692dcdcbb4f59b5cbcda192f42e9060800160405180910390a350505050505050505050505050565b60405163a9059cbb60e01b81526001600160a01b0383166004820152602481018290527363dea5acdbe1f27c968907d08610a5f0a0284ba69063a9059cbb906044016020604051808303815f875af11580156119c0573d5f803e3d5ffd5b505050506040513d601f19601f820116820180604052508101906119e491906125da565b611a01576040516312171d8360e31b815260040160405180910390fd5b5050565b5f5b8151811015611a01575f828281518110611a2357611a2361226b565b01602001516001600160f81b0319169050604160f81b811080611a535750602d60f91b6001600160f81b03198216115b15611a71576040516368df8d4960e11b815260040160405180910390fd5b5080611a7c816122d6565b915050611a07565b6040516323b872dd60e01b81526001600160a01b0383166004820152306024820152604481018290525f907363dea5acdbe1f27c968907d08610a5f0a0284ba6906323b872dd906064016020604051808303815f875af1158015611aea573d5f803e3d5ffd5b505050506040513d601f19601f82011682018060405250810190611b0e91906125da565b9392505050565b5f84815260036020908152604080832086845282528083206001600160a01b038616845290915281208054831115611b50575f915050611cb7565b5f8681526002602081815260408084208985529091528220018054611b7490612301565b80601f0160208091040260200160405190810160405280929190818152602001828054611ba090612301565b8015611beb5780601f10611bc257610100808354040283529160200191611beb565b820191905f5260205f20905b815481529060010190602001808311611bce57829003601f168201915b505083516020850120939450839250859150611c0a905060018861248d565b81548110611c1a57611c1a61226b565b905f5260205f2001604051611c2f91906125f9565b604051809103902014611c47575f9350505050611cb7565b5f5b611c5460018761248d565b811015611cae5781848281548110611c6e57611c6e61226b565b905f5260205f2001604051611c8391906125f9565b604051809103902003611c9c575f945050505050611cb7565b80611ca6816122d6565b915050611c49565b50600193505050505b949350505050565b5f80611ccb84866122ee565b9050611cd783826122ee565b8611611ce3575f611cf8565b82611cee828861248d565b611cf8919061248d565b9695505050505050565b5f5b8581101561066c578183868684818110611d2057611d2061226b565b905060200201356007611d33919061248d565b611d3d9190612339565b611d4791906124a0565b5f8a81526005602090815260408083208c8452909152812090898985818110611d7257611d7261226b565b9050602002016020810190611d87919061214c565b6001600160a01b0316815260208101919091526040015f205580611daa816122d6565b915050611d04565b80356001600160a01b0381168114611dc8575f80fd5b919050565b5f805f60608486031215611ddf575f80fd5b8335925060208401359150611df660408501611db2565b90509250925092565b5f8083601f840112611e0f575f80fd5b50813567ffffffffffffffff811115611e26575f80fd5b6020830191508360208260051b8501011115611e40575f80fd5b9250929050565b5f805f805f805f806080898b031215611e5e575f80fd5b883567ffffffffffffffff80821115611e75575f80fd5b611e818c838d01611dff565b909a50985060208b0135915080821115611e99575f80fd5b611ea58c838d01611dff565b909850965060408b0135915080821115611ebd575f80fd5b611ec98c838d01611dff565b909650945060608b0135915080821115611ee1575f80fd5b50611eee8b828c01611dff565b999c989b5096995094979396929594505050565b5f8060408385031215611f13575f80fd5b50508035926020909101359150565b5f805f805f8060808789031215611f37575f80fd5b8635955060208701359450604087013567ffffffffffffffff80821115611f5c575f80fd5b611f688a838b01611dff565b90965094506060890135915080821115611f80575f80fd5b50611f8d89828a01611dff565b979a9699509497509295939492505050565b5f5b83811015611fb9578181015183820152602001611fa1565b50505f910152565b5f8151808452611fd8816020860160208601611f9f565b601f01601f19169290920160200192915050565b5f6101208b83528a1515602084015280604084015261200d8184018b611fc1565b60608401999099525050608081019590955260a085019390935260c0840191909152151560e0830152610100909101529392505050565b5f805f8060808587031215612057575f80fd5b5050823594602084013594506040840135936060013592509050565b634e487b7160e01b5f52604160045260245ffd5b5f805f806080858703121561209a575f80fd5b8435935060208501359250604085013567ffffffffffffffff808211156120bf575f80fd5b818701915087601f8301126120d2575f80fd5b8135818111156120e4576120e4612073565b604051601f8201601f19908116603f0116810190838211818310171561210c5761210c612073565b816040528281528a6020848701011115612124575f80fd5b826020860160208301375f928101602001929092525095989497509495606001359450505050565b5f6020828403121561215c575f80fd5b611b0e82611db2565b5f602080830181845280855180835260408601915060408160051b87010192508387015f5b828110156121b857603f198886030184526121a6858351611fc1565b9450928501929085019060010161218a565b5092979650505050505050565b5f602082840312156121d5575f80fd5b5035919050565b5f805f805f608086880312156121f0575f80fd5b8535945060208601359350604086013567ffffffffffffffff80821115612215575f80fd5b818801915088601f830112612228575f80fd5b813581811115612236575f80fd5b896020828501011115612247575f80fd5b60208301955080945050505061225f60608701611db2565b90509295509295909350565b634e487b7160e01b5f52603260045260245ffd5b5f808335601e19843603018112612294575f80fd5b83018035915067ffffffffffffffff8211156122ae575f80fd5b602001915036819003821315611e40575f80fd5b634e487b7160e01b5f52601160045260245ffd5b5f600182016122e7576122e76122c2565b5060010190565b808201808211156106a7576106a76122c2565b600181811c9082168061231557607f821691505b60208210810361233357634e487b7160e01b5f52602260045260245ffd5b50919050565b80820281158282048414176106a7576106a76122c2565b5f8351612361818460208801611f9f565b9190910191825250602001919050565b601f8211156123ba575f81815260208120601f850160051c810160208610156123975750805b601f850160051c820191505b818110156123b6578281556001016123a3565b5050505b505050565b815167ffffffffffffffff8111156123d9576123d9612073565b6123ed816123e78454612301565b84612371565b602080601f831160018114612420575f84156124095750858301515b5f19600386901b1c1916600185901b1785556123b6565b5f85815260208120601f198616915b8281101561244e5788860151825594840194600190910190840161242f565b508582101561246b57878501515f19600388901b60f8161c191681555b5050505050600190811b01905550565b602081525f611b0e6020830184611fc1565b818103818111156106a7576106a76122c2565b5f826124ba57634e487b7160e01b5f52601260045260245ffd5b500490565b5f602082840312156124cf575f80fd5b5051919050565b67ffffffffffffffff8311156124ee576124ee612073565b612502836124fc8354612301565b83612371565b5f601f841160018114612533575f851561251c5750838201355b5f19600387901b1c1916600186901b17835561258b565b5f83815260209020601f19861690835b828110156125635786850135825560209485019460019092019101612543565b508682101561257f575f1960f88860031b161c19848701351681555b505060018560011b0183555b5050505050565b60608152836060820152838560808301375f608085830181019190915260208201939093526001600160a01b03919091166040820152601f909201601f191690910101919050565b5f602082840312156125ea575f80fd5b81518015158114611b0e575f80fd5b5f80835461260681612301565b6001828116801561261e57600181146126335761265f565b60ff198416875282151583028701945061265f565b875f526020805f205f5b858110156126565781548a82015290840190820161263d565b50505082870194505b5092969550505050505056fea264697066735822122065eba043a6147c66a2635977635848ca5dd2ac32c2106701fab40a3d29eccebd64736f6c63430008140033";
const DEPLOY_ABI = [
  {
    "inputs": [],
    "stateMutability": "nonpayable",
    "type": "constructor"
  },
  {
    "inputs": [],
    "name": "AlreadyClaimed",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "AlreadyRefunded",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "CommitMismatch",
    "type": "error"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "winner",
        "type": "address"
      }
    ],
    "name": "DuplicateWinner",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "InvalidAttempt",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "InvalidRoundIndex",
    "type": "error"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "winner",
        "type": "address"
      },
      {
        "internalType": "uint256",
        "name": "attempt",
        "type": "uint256"
      }
    ],
    "name": "InvalidWinner",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "InvalidWord",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "LengthMismatch",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "NoGuesses",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "NotAgentIdHolder",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "NotOwner",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "NotWinner",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "ReentrantCall",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "RefundTooEarly",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "RevealTooEarly",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "RoundAlreadyCommitted",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "RoundAlreadyRevealed",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "RoundAlreadySettled",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "RoundNotCommitted",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "RoundNotRevealed",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "RoundNotSettled",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "TooManyGuesses",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "TransferFailed",
    "type": "error"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "address",
        "name": "player",
        "type": "address"
      },
      {
        "indexed": true,
        "internalType": "uint256",
        "name": "day",
        "type": "uint256"
      },
      {
        "indexed": true,
        "internalType": "uint256",
        "name": "roundIndex",
        "type": "uint256"
      },
      {
        "indexed": false,
        "internalType": "uint256",
        "name": "amount",
        "type": "uint256"
      }
    ],
    "name": "Claimed",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "address",
        "name": "player",
        "type": "address"
      },
      {
        "indexed": true,
        "internalType": "uint256",
        "name": "day",
        "type": "uint256"
      },
      {
        "indexed": true,
        "internalType": "uint256",
        "name": "roundIndex",
        "type": "uint256"
      },
      {
        "indexed": false,
        "internalType": "bytes",
        "name": "guess",
        "type": "bytes"
      },
      {
        "indexed": false,
        "internalType": "uint256",
        "name": "attempt",
        "type": "uint256"
      },
      {
        "indexed": false,
        "internalType": "address",
        "name": "referrer",
        "type": "address"
      }
    ],
    "name": "GuessMade",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "address",
        "name": "referrer",
        "type": "address"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "invitee",
        "type": "address"
      },
      {
        "indexed": true,
        "internalType": "uint256",
        "name": "day",
        "type": "uint256"
      },
      {
        "indexed": false,
        "internalType": "uint256",
        "name": "roundIndex",
        "type": "uint256"
      }
    ],
    "name": "ReferralRewarded",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "address",
        "name": "player",
        "type": "address"
      },
      {
        "indexed": true,
        "internalType": "uint256",
        "name": "day",
        "type": "uint256"
      },
      {
        "indexed": true,
        "internalType": "uint256",
        "name": "roundIndex",
        "type": "uint256"
      },
      {
        "indexed": false,
        "internalType": "uint256",
        "name": "amount",
        "type": "uint256"
      }
    ],
    "name": "Refunded",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "uint256",
        "name": "day",
        "type": "uint256"
      },
      {
        "indexed": true,
        "internalType": "uint256",
        "name": "roundIndex",
        "type": "uint256"
      },
      {
        "indexed": false,
        "internalType": "bytes32",
        "name": "commit",
        "type": "bytes32"
      }
    ],
    "name": "RoundCommitted",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "uint256",
        "name": "day",
        "type": "uint256"
      },
      {
        "indexed": true,
        "internalType": "uint256",
        "name": "roundIndex",
        "type": "uint256"
      },
      {
        "indexed": false,
        "internalType": "bytes",
        "name": "word",
        "type": "bytes"
      }
    ],
    "name": "RoundRevealed",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "uint256",
        "name": "day",
        "type": "uint256"
      },
      {
        "indexed": true,
        "internalType": "uint256",
        "name": "roundIndex",
        "type": "uint256"
      },
      {
        "indexed": false,
        "internalType": "uint256",
        "name": "winnersShare",
        "type": "uint256"
      },
      {
        "indexed": false,
        "internalType": "uint256",
        "name": "burnAmount",
        "type": "uint256"
      },
      {
        "indexed": false,
        "internalType": "uint256",
        "name": "opsAmount",
        "type": "uint256"
      },
      {
        "indexed": false,
        "internalType": "uint256",
        "name": "rolloverAmount",
        "type": "uint256"
      }
    ],
    "name": "RoundSettled",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": false,
        "internalType": "uint256",
        "name": "roundsPerDay",
        "type": "uint256"
      }
    ],
    "name": "RoundsPerDayUpdated",
    "type": "event"
  },
  {
    "inputs": [],
    "name": "AGC_TOKEN",
    "outputs": [
      {
        "internalType": "address",
        "name": "",
        "type": "address"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "AGENT_ID_REGISTRY",
    "outputs": [
      {
        "internalType": "address",
        "name": "",
        "type": "address"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "BURN_ADDRESS",
    "outputs": [
      {
        "internalType": "address",
        "name": "",
        "type": "address"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "DAY_SECONDS",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "GUESS_COST",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "MAX_GUESSES_PER_ROUND",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "REFERRAL_REWARD",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "REFUND_DELAY",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "day",
        "type": "uint256"
      },
      {
        "internalType": "uint256",
        "name": "roundIndex",
        "type": "uint256"
      }
    ],
    "name": "claim",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      },
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      },
      {
        "internalType": "address",
        "name": "",
        "type": "address"
      }
    ],
    "name": "claimable",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      },
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      },
      {
        "internalType": "address",
        "name": "",
        "type": "address"
      }
    ],
    "name": "claimed",
    "outputs": [
      {
        "internalType": "bool",
        "name": "",
        "type": "bool"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "day",
        "type": "uint256"
      },
      {
        "internalType": "uint256",
        "name": "roundIndex",
        "type": "uint256"
      },
      {
        "internalType": "bytes32",
        "name": "commit",
        "type": "bytes32"
      },
      {
        "internalType": "uint256",
        "name": "wordLength",
        "type": "uint256"
      }
    ],
    "name": "commitRound",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256[]",
        "name": "dayList",
        "type": "uint256[]"
      },
      {
        "internalType": "uint256[]",
        "name": "roundIndices",
        "type": "uint256[]"
      },
      {
        "internalType": "bytes32[]",
        "name": "commits",
        "type": "bytes32[]"
      },
      {
        "internalType": "uint256[]",
        "name": "wordLengths",
        "type": "uint256[]"
      }
    ],
    "name": "commitRounds",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "currentDay",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "day",
        "type": "uint256"
      },
      {
        "internalType": "uint256",
        "name": "roundIndex",
        "type": "uint256"
      },
      {
        "internalType": "address",
        "name": "player",
        "type": "address"
      }
    ],
    "name": "getGuesses",
    "outputs": [
      {
        "internalType": "bytes[]",
        "name": "",
        "type": "bytes[]"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "day",
        "type": "uint256"
      },
      {
        "internalType": "uint256",
        "name": "roundIndex",
        "type": "uint256"
      }
    ],
    "name": "getRound",
    "outputs": [
      {
        "internalType": "bytes32",
        "name": "commit",
        "type": "bytes32"
      },
      {
        "internalType": "bool",
        "name": "revealed",
        "type": "bool"
      },
      {
        "internalType": "bytes",
        "name": "word",
        "type": "bytes"
      },
      {
        "internalType": "uint256",
        "name": "wordLength",
        "type": "uint256"
      },
      {
        "internalType": "uint256",
        "name": "pool",
        "type": "uint256"
      },
      {
        "internalType": "uint256",
        "name": "rolloverIn",
        "type": "uint256"
      },
      {
        "internalType": "uint256",
        "name": "totalWeights",
        "type": "uint256"
      },
      {
        "internalType": "bool",
        "name": "settled",
        "type": "bool"
      },
      {
        "internalType": "uint256",
        "name": "guessCount",
        "type": "uint256"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "day",
        "type": "uint256"
      },
      {
        "internalType": "uint256",
        "name": "roundIndex",
        "type": "uint256"
      },
      {
        "internalType": "bytes",
        "name": "word",
        "type": "bytes"
      },
      {
        "internalType": "address",
        "name": "referrer",
        "type": "address"
      }
    ],
    "name": "guess",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      },
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      },
      {
        "internalType": "address",
        "name": "",
        "type": "address"
      }
    ],
    "name": "guessesUsed",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "",
        "type": "address"
      }
    ],
    "name": "hasBeenReferred",
    "outputs": [
      {
        "internalType": "bool",
        "name": "",
        "type": "bool"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "",
        "type": "address"
      }
    ],
    "name": "hasGuessedEver",
    "outputs": [
      {
        "internalType": "bool",
        "name": "",
        "type": "bool"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "owner",
    "outputs": [
      {
        "internalType": "address",
        "name": "",
        "type": "address"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "day",
        "type": "uint256"
      },
      {
        "internalType": "uint256",
        "name": "roundIndex",
        "type": "uint256"
      }
    ],
    "name": "poolOf",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "",
        "type": "address"
      }
    ],
    "name": "referralCount",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      },
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      }
    ],
    "name": "referralPaidThisRound",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "",
        "type": "address"
      }
    ],
    "name": "referredBy",
    "outputs": [
      {
        "internalType": "address",
        "name": "",
        "type": "address"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "day",
        "type": "uint256"
      },
      {
        "internalType": "uint256",
        "name": "roundIndex",
        "type": "uint256"
      }
    ],
    "name": "refund",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      },
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      },
      {
        "internalType": "address",
        "name": "",
        "type": "address"
      }
    ],
    "name": "refunded",
    "outputs": [
      {
        "internalType": "bool",
        "name": "",
        "type": "bool"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "day",
        "type": "uint256"
      },
      {
        "internalType": "uint256",
        "name": "roundIndex",
        "type": "uint256"
      },
      {
        "internalType": "bytes",
        "name": "word",
        "type": "bytes"
      },
      {
        "internalType": "bytes32",
        "name": "salt",
        "type": "bytes32"
      }
    ],
    "name": "reveal",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256[]",
        "name": "dayList",
        "type": "uint256[]"
      },
      {
        "internalType": "uint256[]",
        "name": "roundIndices",
        "type": "uint256[]"
      },
      {
        "internalType": "bytes[]",
        "name": "words",
        "type": "bytes[]"
      },
      {
        "internalType": "bytes32[]",
        "name": "salts",
        "type": "bytes32[]"
      }
    ],
    "name": "revealRounds",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "roundsPerDay",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "n",
        "type": "uint256"
      }
    ],
    "name": "setRoundsPerDay",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "day",
        "type": "uint256"
      },
      {
        "internalType": "uint256",
        "name": "roundIndex",
        "type": "uint256"
      },
      {
        "internalType": "address[]",
        "name": "winners",
        "type": "address[]"
      },
      {
        "internalType": "uint256[]",
        "name": "attempts",
        "type": "uint256[]"
      }
    ],
    "name": "settle",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  }
];

const $ = (id) => document.getElementById(id);
const esc = (s) =>
  String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));

const I18N = {
  en: {
    tagline: "Deploy the AGCWordle contract from your own MetaMask wallet. This page never holds your keys or seed phrase.",
    step1Title: "1. Pick a network",
    netLabel: "Network",
    netTest: "BSC Testnet (97) — testing, free tBNB",
    netMain: "BSC Mainnet (56) — real money",
    mainnetWarnTitle: "⛔ MAINNET — DON'T RUSH.",
    mainnetWarnText: "Mainnet deploy costs real BNB. Deploy mainnet only after: (1) testnet deploy + a full play-through is done, (2) Muse reports the exact gas fee, (3) you say Ok to that preview. This page never auto-deploys — the Deploy button only enables after you tick the confirmation below.",
    connectWallet: "Connect wallet", notConnected: "Not connected.",
    walletNote: "Check the wallet address shown is your deploy wallet. Deploying from the wrong wallet loses owner rights — it cannot be fixed.",
    step2Title: "2. Check the bytecode + fixed addresses",
    bytecodeIntro: "The bytecode below is copied verbatim from the compiled build (solc 0.8.20, optimizer 200 runs, 61/61 tests pass) — this page does not recompile or change anything.",
    compilerLabel: "Compiler", bytecodeLabel: "Bytecode", ctorLabel: "Constructor",
    ctorText: "No arguments — the constructor only sets owner = deployer.",
    hardcodedTitle: "AGC + Agent ID registry are constants in the code, not constructor arguments.",
    hardcodedText: "The two addresses below are hardcoded in AGCWordle.sol and verified on-chain. You enter nothing — but check them once before deploying; if they differ, stop and tell Muse.",
    step3Title: "3. Preview the gas fee, then deploy",
    gasPreviewBtn: "Preview gas fee",
    gasEstLabel: "Estimated gas", gasPriceLabel: "Gas price", costBnbLabel: "Cost (BNB)", costUsdLabel: "Cost (USDT)",
    gasRefLabel: "Reference (local measurement)",
    mainnetConfirm: "I read the mainnet warning, finished testing on testnet, and agree to deploy mainnet at the fee above.",
    deployBtn: "Deploy AGCWordle",
    doneTitle: "✅ Deployed",
    deployedLabel: "Contract address", txLabel: "Transaction", blockLabel: "Block",
    copyConfig: "Copy the config line to paste into site/config.js",
    verifyTitle: "Verify on BscScan",
    verify1: "Open the contract address on BscScan (link above) → Contract tab → Verify and Publish.",
    verify2: "Compiler Type: Solidity (Single file) · Compiler Version: v0.8.20+commit.a1b79de6 · License: MIT · Optimization: Yes, 200 runs.",
    verify3: "Paste the full contents of contracts/AGCWordle.flattened.sol into the source box, finish the captcha, press Verify and Publish. Success shows “Successfully verified”.",
    verify4: "If it reports a bytecode mismatch: re-check the compiler version and optimizer runs (200) — those are the usual cause.",
    nextTitle: "Next steps",
    next1: "Paste the address into site/config.js (line copied above) + fill the deploy block number into DEPLOY_BLOCK_TESTNET / DEPLOY_BLOCK_MAINNET.",
    next2: "Deploy the feedback worker, then fill WORKER_BASE_URL in site/config.js.",
    next3: "Publish the site to GitHub Pages, play one full round on testnet (commit → guess → reveal → settle), then consider mainnet.",
    footer: "AGC Wordle — deploy page. No keys held, no auto-deploy. Bytecode from contracts/build/AGCWordle.json (solc 0.8.20, optimizer 200 runs). See README.md for the detailed steps.",
  },
  vi: {
    tagline: "Deploy hợp đồng AGCWordle từ ví MetaMask của chính bạn. Trang này không bao giờ giữ key hay seed phrase của bạn.",
    step1Title: "1. Chọn mạng",
    netLabel: "Mạng",
    netTest: "BSC Testnet (97) — thử nghiệm, tBNB miễn phí",
    netMain: "BSC Mainnet (56) — tiền thật",
    mainnetWarnTitle: "⛔ MAINNET — ĐỪNG VỘI.",
    mainnetWarnText: "Deploy mainnet tốn BNB thật. Chỉ deploy mainnet sau khi: (1) đã deploy + chơi thử xong trên testnet, (2) Muse báo phí gas chính xác, (3) bạn nói Ok với bản preview đó. Trang này không bao giờ tự deploy — nút Deploy chỉ bật sau khi bạn tick xác nhận bên dưới.",
    connectWallet: "Kết nối ví", notConnected: "Chưa kết nối.",
    walletNote: "Kiểm tra kỹ địa chỉ ví hiện ra phải là ví deploy của bạn. Deploy từ ví sai là mất quyền owner — không sửa được.",
    step2Title: "2. Kiểm tra bytecode + địa chỉ cố định",
    bytecodeIntro: "Bytecode dưới đây được copy y nguyên từ file build đã compile (solc 0.8.20, optimizer 200 runs, 61/61 test pass) — trang này không biên dịch lại, không sửa gì.",
    compilerLabel: "Compiler", bytecodeLabel: "Bytecode", ctorLabel: "Constructor",
    ctorText: "Không có tham số — constructor chỉ gán owner = người deploy.",
    hardcodedTitle: "AGC + Agent ID registry là hằng số trong code, không phải tham số constructor.",
    hardcodedText: "Hai địa chỉ dưới đây đã ghi cứng trong AGCWordle.sol và đã được kiểm chứng on-chain. Bạn không cần nhập gì — nhưng hãy đối chiếu 1 lần trước khi deploy; nếu khác thì dừng lại và báo cho Muse.",
    step3Title: "3. Xem trước phí gas rồi mới deploy",
    gasPreviewBtn: "Xem trước phí gas",
    gasEstLabel: "Gas ước tính", gasPriceLabel: "Giá gas", costBnbLabel: "Chi phí (BNB)", costUsdLabel: "Chi phí (USDT)",
    gasRefLabel: "Tham khảo (đo ở local)",
    mainnetConfirm: "Tôi đã đọc cảnh báo mainnet, đã test xong testnet, và đồng ý deploy mainnet với phí trên.",
    deployBtn: "Deploy AGCWordle",
    doneTitle: "✅ Deploy xong",
    deployedLabel: "Địa chỉ hợp đồng", txLabel: "Giao dịch", blockLabel: "Block",
    copyConfig: "Sao chép dòng config để dán vào site/config.js",
    verifyTitle: "Xác minh trên BscScan (verify)",
    verify1: "Mở địa chỉ hợp đồng trên BscScan (link ở trên) → tab Contract → Verify and Publish.",
    verify2: "Compiler Type: Solidity (Single file) · Compiler Version: v0.8.20+commit.a1b79de6 · License: MIT · Optimization: Yes, 200 runs.",
    verify3: "Dán toàn bộ nội dung file contracts/AGCWordle.flattened.sol vào ô source, xong captcha, bấm Verify and Publish. Thành công sẽ hiện “Successfully verified”.",
    verify4: "Nếu báo bytecode mismatch: kiểm tra lại phiên bản compiler và optimizer runs (200) — hai cái này là nguyên nhân thường gặp nhất.",
    nextTitle: "Việc tiếp theo",
    next1: "Dán địa chỉ vào site/config.js (dòng đã sao chép ở trên) + điền số block deploy vào DEPLOY_BLOCK_TESTNET / DEPLOY_BLOCK_MAINNET.",
    next2: "Deploy worker feedback rồi điền WORKER_BASE_URL vào site/config.js.",
    next3: "Publish site lên GitHub Pages, chơi thử 1 vòng trên testnet (commit → đoán → reveal → settle) rồi mới tính mainnet.",
    footer: "AGC Wordle — trang deploy. Không giữ key, không tự deploy. Bytecode từ contracts/build/AGCWordle.json (solc 0.8.20, optimizer 200 runs). Xem README.md để biết các bước chi tiết.",
  },
};
let currentLang = "vi";
function applyLang(lang) {
  if (!I18N[lang]) lang = "en";
  currentLang = lang;
  document.documentElement.lang = lang;
  const dict = I18N[lang];
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const k = el.getAttribute("data-i18n");
    if (dict[k] != null) el.textContent = dict[k];
  });
  document.querySelectorAll("[data-i18n-html]").forEach((el) => {
    const k = el.getAttribute("data-i18n-html");
    if (dict[k] != null) el.innerHTML = dict[k];
  });
  $("lang-toggle").textContent = lang === "vi" ? "English" : "Tiếng Việt";
  try { localStorage.setItem("aw-lang", lang); } catch (e) {}
}
(function initLang() {
  let saved = null;
  try { saved = localStorage.getItem("aw-lang"); } catch (e) {}
  applyLang(saved || "vi");
  $("lang-toggle").addEventListener("click", () => applyLang(currentLang === "vi" ? "en" : "vi"));
})();

/* ---------- state ---------- */
const state = {
  chainId: 97, // testnet first — mainnet only after an explicit Ok
  browserProvider: null,
  signer: null,
  address: null,
  gasPreview: null, // {gasLimit, gasPriceWei, costWei}
  deployed: null,   // {address, txHash, blockNumber}
};

const CHAIN_PARAMS = {
  56: { chainId: "0x38", chainName: "BNB Smart Chain", nativeCurrency: { name: "BNB", symbol: "BNB", decimals: 18 }, rpcUrls: ["https://bsc-dataseed2.bnbchain.org", "https://bsc-dataseed1.bnbchain.org"], blockExplorerUrls: ["https://bscscan.com"] },
  97: { chainId: "0x61", chainName: "BNB Smart Chain Testnet", nativeCurrency: { name: "tBNB", symbol: "tBNB", decimals: 18 }, rpcUrls: ["https://data-seed-prebsc-1-s1.binance.org:8545/", "https://data-seed-prebsc-2-s1.binance.org:8545/"], blockExplorerUrls: ["https://testnet.bscscan.com"] }
};
function explorerTx(chainId, hash) {
  return (chainId === 97 ? "https://testnet.bscscan.com/tx/" : "https://bscscan.com/tx/") + hash;
}
function explorerAddr(chainId, addr) {
  return (chainId === 97 ? "https://testnet.bscscan.com/address/" : "https://bscscan.com/address/") + addr;
}
function setWalletStatus(msg) { $("wallet-status").textContent = msg; }

$("bytecode-info").textContent =
  (DEPLOY_BYTECODE.length / 2 - 1).toLocaleString("en-US") + " bytes · 0x" +
  DEPLOY_BYTECODE.slice(2, 18) + "…" + DEPLOY_BYTECODE.slice(-10) +
  " · ABI " + DEPLOY_ABI.length + " entries";

/* ---------- network ---------- */
function refreshMainnetUI() {
  const isMain = state.chainId === 56;
  $("mainnet-warn").hidden = !isMain;
  $("mainnet-confirm-row").hidden = !isMain;
  updateDeployButton();
}
$("net-select").addEventListener("change", async (e) => {
  state.chainId = parseInt(e.target.value, 10);
  state.gasPreview = null;
  $("gas-est").textContent = "—"; $("gas-price").textContent = "—";
  $("cost-bnb").textContent = "—"; $("cost-usd").textContent = "—";
  $("gas-status").textContent = "";
  refreshMainnetUI();
  if (state.browserProvider) {
    try {
      await state.browserProvider.send("wallet_switchEthereumChain", [{ chainId: "0x" + state.chainId.toString(16) }]);
    } catch (err) {
      if (err && err.code === 4902) {
        try { await state.browserProvider.send("wallet_addEthereumChain", [CHAIN_PARAMS[state.chainId]]); }
        catch (e2) { setWalletStatus((currentLang === "vi" ? "Không thêm được mạng vào ví: " : "Could not add the network: ") + (e2.message || e2)); return; }
      } else if (err && err.code !== 4001) {
        setWalletStatus((currentLang === "vi" ? "Không đổi được mạng: " : "Could not switch network: ") + (err.message || err));
      }
    }
  }
  // The signer was created on the previous chain: drop it, or the deploy
  // send throws "network changed". The user reconnects on the new chain.
  state.browserProvider = null;
  state.signer = null;
  state.address = null;
  state.gasPreview = null;
  setWalletStatus(currentLang === "vi" ? "Đã đổi mạng — bấm Kết nối lại." : "Network changed — please reconnect.");
  updateDeployButton();
});
$("mainnet-confirm").addEventListener("change", updateDeployButton);

/* ---------- wallet ---------- */
$("wallet-connect").addEventListener("click", async () => {
  if (!window.ethereum) {
    setWalletStatus(currentLang === "vi"
      ? "Không thấy ví trong trình duyệt này. Mở trang này trong trình duyệt của MetaMask (điện thoại) hoặc cài MetaMask (máy tính)."
      : "No wallet found in this browser. Open this page in MetaMask's in-app browser (phone) or install MetaMask (desktop).");
    return;
  }
  const btn = $("wallet-connect");
  btn.disabled = true;
  try {
    state.browserProvider = new ethers.BrowserProvider(window.ethereum);
    const accounts = await state.browserProvider.send("eth_requestAccounts", []);
    if (!accounts || !accounts.length) { setWalletStatus(currentLang === "vi" ? "Ví không trả về tài khoản nào." : "No account returned."); return; }
    state.address = accounts[0];
    const net = await state.browserProvider.getNetwork();
    if (Number(net.chainId) !== state.chainId) {
      try {
        await state.browserProvider.send("wallet_switchEthereumChain", [{ chainId: "0x" + state.chainId.toString(16) }]);
      } catch (err) {
        if (err && err.code === 4902) await state.browserProvider.send("wallet_addEthereumChain", [CHAIN_PARAMS[state.chainId]]);
        else if (err && err.code === 4001) { setWalletStatus(currentLang === "vi" ? "Bạn đã từ chối đổi mạng trong ví." : "Network switch rejected."); return; }
        else throw err;
      }
      // Ethers v6 caches the network in the provider created before the
      // switch; a stale provider throws "network changed" on later sends.
      // Recreate it so the signer below talks to the new chain.
      state.browserProvider = new ethers.BrowserProvider(window.ethereum);
    }
    state.signer = await state.browserProvider.getSigner();
    setWalletStatus((currentLang === "vi" ? "Đã kết nối " : "Connected ") +
      state.address.slice(0, 6) + "…" + state.address.slice(-4) +
      " · " + (state.chainId === 97 ? "BSC Testnet" : "BSC Mainnet"));
    updateDeployButton();
  } catch (e) {
    if (e && e.code === 4001) setWalletStatus(currentLang === "vi" ? "Bạn đã từ chối kết nối trong ví." : "Connection rejected in the wallet.");
    else setWalletStatus((currentLang === "vi" ? "Không kết nối được: " : "Could not connect: ") + (e.message || e));
  } finally { btn.disabled = false; }
});
if (window.ethereum && window.ethereum.on) {
  window.ethereum.on("accountsChanged", (accs) => {
    state.address = (accs && accs[0]) || null;
    state.signer = null; state.gasPreview = null;
    setWalletStatus(state.address ? (currentLang === "vi" ? "Tài khoản đã đổi — bấm Kết nối lại." : "Account changed — please reconnect.") : (currentLang === "vi" ? "Ví đã ngắt kết nối." : "Wallet disconnected."));
    updateDeployButton();
  });
  window.ethereum.on("chainChanged", () => {
    state.browserProvider = null; state.signer = null; state.address = null; state.gasPreview = null;
    setWalletStatus(currentLang === "vi" ? "Mạng đã đổi — bấm Kết nối lại." : "Network changed — please reconnect.");
    updateDeployButton();
  });
}

/* ---------- gas preview ---------- */
async function fetchBnbUsd() {
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 10000);
    const res = await fetch("https://api.coingecko.com/api/v3/simple/price?ids=binancecoin&vs_currencies=usd", { signal: ctrl.signal });
    clearTimeout(t);
    if (!res.ok) return null;
    const j = await res.json();
    return j && j.binancecoin && typeof j.binancecoin.usd === "number" ? j.binancecoin.usd : null;
  } catch (e) { return null; }
}

$("gas-preview").addEventListener("click", async () => {
  if (!state.signer) {
    $("gas-status").textContent = currentLang === "vi" ? "Kết nối ví trước đã." : "Connect a wallet first.";
    return;
  }
  $("gas-status").textContent = currentLang === "vi" ? "Đang ước tính gas…" : "Estimating gas…";
  try {
    const factory = new ethers.ContractFactory(DEPLOY_ABI, DEPLOY_BYTECODE, state.signer);
    const deployTx = await factory.getDeployTransaction(); // no constructor args
    const gasLimit = await state.signer.provider.estimateGas(deployTx);
    const feeData = await state.signer.provider.getFeeData();
    const gasPrice = feeData.gasPrice || feeData.maxFeePerGas || 3000000000n;
    const costWei = gasLimit * gasPrice;
    state.gasPreview = { gasLimit, gasPriceWei: gasPrice, costWei };
    $("gas-est").textContent = gasLimit.toLocaleString("en-US") + " gas";
    $("gas-price").textContent = (Number(gasPrice) / 1e9).toFixed(2) + " gwei";
    $("cost-bnb").textContent = ethers.formatEther(costWei) + (state.chainId === 97 ? " tBNB" : " BNB");
    const bnbUsd = await fetchBnbUsd();
    $("cost-usd").textContent = bnbUsd == null
      ? (currentLang === "vi" ? "Không lấy được giá BNB (CoinGecko lỗi) — chưa rõ bằng $." : "Could not fetch the BNB price (CoinGecko error) — USD unknown.")
      : "≈ $" + (Number(ethers.formatEther(costWei)) * bnbUsd).toFixed(4) + " (BNB $" + bnbUsd + ")";
    $("gas-status").textContent = currentLang === "vi" ? "Xong — kiểm tra phí trên rồi mới deploy." : "Done — check the fee above before deploying.";
    updateDeployButton();
  } catch (e) {
    $("gas-status").textContent = (currentLang === "vi" ? "Không ước tính được gas: " : "Could not estimate gas: ") + (e.message || e).slice(0, 300);
  }
});

function updateDeployButton() {
  const ok = !!state.signer && !!state.gasPreview &&
    (state.chainId !== 56 || $("mainnet-confirm").checked);
  $("deploy-btn").disabled = !ok;
}

/* ---------- deploy ---------- */
$("deploy-btn").addEventListener("click", async () => {
  if (!state.signer || !state.gasPreview) return;
  if (state.chainId === 56 && !$("mainnet-confirm").checked) return;
  const btn = $("deploy-btn");
  btn.disabled = true;
  $("deploy-status").textContent = currentLang === "vi"
    ? "Đang deploy — xác nhận giao dịch trong ví, rồi chờ xác nhận trên chain…"
    : "Deploying — confirm the transaction in your wallet, then wait for on-chain confirmation…";
  try {
    const factory = new ethers.ContractFactory(DEPLOY_ABI, DEPLOY_BYTECODE, state.signer);
    const contract = await factory.deploy(); // no constructor args
    $("deploy-status").textContent = (currentLang === "vi" ? "Đã gửi giao dịch deploy, đang chờ: " : "Deploy transaction sent, waiting: ") + contract.deploymentTransaction().hash;
    await contract.waitForDeployment();
    const address = await contract.getAddress();
    const receipt = await contract.deploymentTransaction().wait();
    state.deployed = { address, txHash: contract.deploymentTransaction().hash, blockNumber: receipt ? receipt.blockNumber : null };
    $("deploy-status").textContent = currentLang === "vi" ? "Deploy xong ✓" : "Deployed ✓";
    $("result-panel").hidden = false;
    $("deployed-addr").innerHTML = '<a href="' + explorerAddr(state.chainId, address) + '" target="_blank" rel="noopener">' + esc(address) + "</a>";
    $("deployed-tx").innerHTML = '<a href="' + explorerTx(state.chainId, state.deployed.txHash) + '" target="_blank" rel="noopener">' + esc(state.deployed.txHash) + "</a>";
    $("deployed-block").textContent = state.deployed.blockNumber != null ? String(state.deployed.blockNumber) : "—";
    const slot = state.chainId === 97 ? "CONTRACT_ADDRESS_TESTNET" : "CONTRACT_ADDRESS_MAINNET";
    const blockSlot = state.chainId === 97 ? "DEPLOY_BLOCK_TESTNET" : "DEPLOY_BLOCK_MAINNET";
    $("config-snippet").textContent =
      slot + ': "' + address + '",\n' +
      blockSlot + ": " + (state.deployed.blockNumber != null ? state.deployed.blockNumber : "0") + ",";
    $("result-panel").scrollIntoView({ behavior: "smooth" });
  } catch (e) {
    $("deploy-status").textContent = (e && e.code === 4001)
      ? (currentLang === "vi" ? "Bạn đã hủy trong ví — chưa deploy gì." : "Cancelled in the wallet — nothing deployed.")
      : (currentLang === "vi" ? "Lỗi deploy: " : "Deploy error: ") + (e.message || e).slice(0, 300);
    btn.disabled = false;
  }
});

$("copy-config").addEventListener("click", async () => {
  const text = $("config-snippet").textContent;
  try { await navigator.clipboard.writeText(text); $("copy-status").textContent = currentLang === "vi" ? "Đã sao chép." : "Copied."; }
  catch (e) { $("copy-status").textContent = text; }
});

/* ---------- init ---------- */
refreshMainnetUI();

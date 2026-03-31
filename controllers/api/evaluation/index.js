'use strict';

var userModel = require('../../../models/wmbbusers.js');
var evaluationModel = require('../../../models/evaluation.js');
var simpenqucountModel = require('../../../models/simpenqucount.js');
var perscoreModel = require('../../../models/perscore.js');
var MoneyGiftModel = require('../../../models/moneyGift.js');
var request = require('request');
	/*
  var money = 0;
  var a = 0;
  var b = 0;
  

  if (moneyType==1) {
    b=0;
  } else if (moneyType==2) {
    b=10;
  } else if (moneyType==3) {
    b=20
  }

  a = Math.random()*100;  //产生0-100的随机数  >95 发红包18.88，>80发红包8.88，其余发红包2.88
  if (a>95) {
    money = b+18.88;
  } else if (a>80){
    money = b+8.88;
  } else  {
    money = b+2.88;
  }*/


//var key = 'Jftr0JyC68iTopMhxEB7UMsbcPM7zS73';

var GetMoney = function(VIPType) {
	var a,money;
	a = Math.random()*100;
	if (VIPType==1) {
		if (a>80) {
			money = (Math.random() * (30 - 20) + 20).toFixed(2);
		} else if (a>50){
			money = (Math.random() * (20 - 10) + 10).toFixed(2);
		} else  {
			money = (Math.random() * (10 - 5) + 5).toFixed(2);
		}
	} else if (VIPType==2||VIPType==6) {
		if (a>85) {
			money = (Math.random() * (30 - 20) + 20).toFixed(2);
		} else if (a>60){
			money = (Math.random() * (20 - 10) + 10).toFixed(2);
		} else  {
			money = (Math.random() * (10 - 5) + 5).toFixed(2);
		}
	} else if (VIPType==3) {
		if (a>90) {
			money = (Math.random() * (30 - 20) + 20).toFixed(2);
		} else if (a>70){
			money = (Math.random() * (20 - 10) + 10).toFixed(2);
		} else  {
			money = (Math.random() * (10 - 5) + 5).toFixed(2);
		}
	} else if (VIPType==4||VIPType==5) {
		if (a>95) {
			money = (Math.random() * (30 - 20) + 20).toFixed(2);
		} else if (a>80){
			money = (Math.random() * (20 - 10) + 10).toFixed(2);
		} else  {
			money = (Math.random() * (10 - 5) + 5).toFixed(2);
		}
	} else {
		money = 0;
	}
	return money;
}

var SendMoneyGift = function (wxtoken, money,  callback) {
	var url = 'http://webpay.wumaobang.com/api.php';
	var key = '3ddf547ca3917bbeee912100e63c741c'; //秘钥
	request.post({url:url, form:{
		key:key,
		openid:wxtoken,
		total:money
	}}, callback)
};


module.exports = function (router) {
	//详情
	router.get('/Stat/:user/', function (req, res) {
		evaluationModel.statByuser(req.params.user, req.query.serv, req.query.servOpti, req.query.depaPort, req.query.destPort, req.query.port, function (err, result) {
			if (result.length) {
				res.end('{"err":false,"errMsg":"","stat":' + JSON.stringify(result[0]) + '}');
			}
			else {
				res.end('{"err":true,"errMsg":"操作异常。"}');
			}
		});
	});

	//明细列表
	router.get('/', function(req, res) {
		userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result) {
			if (result) {
				evaluationModel.getevaluationCount(req.query.user, req.body.senduser, function(err, resultCount) {
					if (!err) {
						evaluationModel.getevaluation(req.query.rowCount, req.query.pageIndex, req.query.user, req.query.senduser, function (err, result) {
							if (!err) {
								res.end('{"err":false,"errMsg":"","totalRows":' + resultCount[0].totalRows +
								  ',"rowCount":' + result.length + ',"rows":' + JSON.stringify(result) + '}');
							}
						});
					}
					else {
						res.end('{"err":true,"errMsg":"操作异常。"}');
					}
				});
			}
			else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});

	router.get('/TEST/Money/', function (req, res) {
		var mch_billno = '';
		var Mbody = {};
		
		// for (let i = 0; i < 100; i++) {
		// 	let a = GetMoney(1);
		// 	console.log('a='+a);
		// }    otCoBty7mwJnBxREwK0V07pwztCE
		
		
		SendMoneyGift('otCoBt2d70j7nu_ry3Zs7Q-Doroo', 8.88,  function (error, response, body){
			console.log('error='+error);
			console.log('response='+JSON.stringify(response));
			if (response.statusCode == 200) {
				console.log(response.body);
				// Mbody = JSON.parse(response.body);
				// console.log('status='+Mbody.status);
				// console.log('money='+Mbody.money);
				// console.log('message='+Mbody.message);
				// console.log('body='+response.body);
				// if (Mbody.status == 200) {	
				// 	console.log('OK');
				// 	res.end('{"err":false,"errMsg":"200"}');
				// }
				res.end('{"err":false,"errMsg":"200"}');
			} else {
				res.end('{"err":true,"errMsg":'+Mbody.status+'}');
			}
		}) ;     //发红包		
		res.end('{"err":false,"errMsg":""}');
	});

	//新建
	router.post('/', function (req, res) {
		var score,capt;
		var money = 0;
		var a = 0;
		var b = 0;
		var mch_billno = '';
		var Mbody = {};
		var VIPType=0;
		var wxtoken='';
		userModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(result, msg) {
			console.log(JSON.stringify(msg));
			VIPType = msg.VIPType;
			wxtoken = msg.wxtoken;
			if (result) {
				evaluationModel.existsevaluation(req.body.EType, req.body.ID,function(err, resultexists){
					console.log('length='+resultexists.length);
					if (resultexists.length == 0) {
						evaluationModel.newevaluation(req.body.user, req.body.senduser, req.body.EType, req.body.ID, req.body.anonymous,  
						req.body.ServicesResult, req.body.PriceResult, req.body.Remark,
						function(err,resultevid) {
							console.log('err='+err);
							if (!err) {
								console.log('redp='+req.body.redp);
								if (req.body.redp==1) {
									money=GetMoney(VIPType);
									console.log('money='+money);
									console.log('wxtoken='+wxtoken);
									SendMoneyGift(wxtoken, money,  function (error, response, body){
										console.log('response='+JSON.stringify(response));
										if (response.statusCode == 200) {
											evaluationModel.updatemoney(resultevid,money);
											console.log('OK');
										} else {
											console.log('ERR');
										}
									});									
								} else {
									console.log('NOH');
								}

								perscoreModel.existperscore(req.body.user,'REV',function(err, perscoreresult) {
									if (perscoreresult[0].rcount<30) {
										perscoreModel.newperscore(req.body.user, 'REV', resultevid, '评价新增');
									}
								});
								perscoreModel.existperscore(req.body.senduser,'EV',function(err, perscoreresult) {
									if (perscoreresult[0].rcount<30) {
										perscoreModel.newperscore(req.body.senduser, 'EV', resultevid, '评价新增');
									}
								});
								res.end('{"err":false,"errMsg":"","evaluation":' + resultevid + ',"score":0,"capt":""}');
							}
							else {
								res.end('{"err":true,"errMsg":"操作异常。"}');
							}
						});
					} else {
						res.end('{"err":true,"errMsg":"已评价。"}');
					}
				});
			}
			else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});

//          capt = parseInt(Math.random()*9000+1000);
//          perscoreModel.getperscorebyType('EV', function(err, resultscore) {
//            if (resultscore.length) {
//              score = resultscore[0].score;
//              perscoreModel.newperscore(req.body.senduser, 'EV', resultevid, '评价新增', function(err, newresult) {
//                if (!err) {
//                  evaluationModel.checkIsGift(req.body.user, function(err,resultIsGift){
//                  	console.log('resultIsGift1='+JSON.stringify(resultIsGift[0]));                                        	
//                  	if (resultIsGift[0].IsMGift>0) {
//	                      if (resultIsGift[0].IsMGift==1) {
//						    b=0;
//						  } else if (resultIsGift[0].IsMGift==2) {
//						    b=10;
//						  } else if (resultIsGift[0].IsMGift==3) {
//						    b=20;
//						  }
//						
//						  a = Math.random()*100;  //产生0-100的随机数  >95 发红包18.88，>80发红包8.88，其余发红包2.88
//						  if (a>95) {
//						    money = b+18.88;
//						  } else if (a>80){
//						    money = b+8.88;
//						  } else  {
//						    money = b+2.88;
//						  } 
//                    	SendMoneyGift(req.body.wxtoken, money,  function (error, response, body){
//					          if (!error && response.statusCode == 200) {
//					          	console.log(response.body);
//					            Mbody = JSON.parse(response.body);
//					            console.log('status='+Mbody.status);
//					            console.log('money='+Mbody.money);
//					            console.log('message='+Mbody.message);
//					            console.log('body='+response.body);
//					            if (Mbody.status == 200) {
//					              evaluationModel.updatemoney(resultevid,money);	
//					              money = Mbody.money;
//					              mch_billno = Mbody.mch_billno;
//					            }
//					          } 
//				        	}) ;     //发红包
                      	                                     	
//                      MoneyGiftModel.newMoneyGiftCode(capt, 'EV', resultIsGift[0].IsMGift, resultevid, function(err, resultcapt){
//                        if (resultcapt.affectedRows) {
//                          res.end('{"err":false,"errMsg":"","evaluation":' + resultevid+ ',"score":'+score+',"capt":'+capt+'}');
//                        } else {
//                          res.end('{"err":false,"errMsg":"","evaluation":' + resultevid + ',"score":'+score+',"capt":""}');
//                        }
//                      });
//                    } else {
//                      res.end('{"err":false,"errMsg":"","evaluation":' + resultevid + ',"score":'+score+',"capt":""}');
//                    }
//                  });
//                } else {
//                	console.log('resultIsGift2='+JSON.stringify(resultIsGift[0]));
//                  MoneyGiftModel.checkIsGift(req.body.user, function(err,resultIsGift){
//                    if (resultIsGift[0].IsMGift>0) {
//                    	  SendMoneyGift(req.body.wxtoken, 1,  function (error, response, body){
//								          if (!error && response.statusCode == 200) {
//								            Mbody = JSON.parse(response.body);
//								            console.log('status='+Mbody.status);
//								            console.log('money='+Mbody.money);
//								            console.log('message='+Mbody.message);
//								            console.log('body='+response.body);
//								            if (Mbody.status == 200) {
//								              money = Mbody.money;
//								              mch_billno = Mbody.mch_billno;
//								            }
//								          } 
//							        	}) ;
                      	
//                      MoneyGiftModel.newMoneyGiftCode(capt, 'EV', resultIsGift[0].IsMGift, resultevid, function(err, resultcapt){
//                        if (resultcapt.affectedRows) {
//                          res.end('{"err":false,"errMsg":"","evaluation":' + resultevid + ',"score":0,"capt":'+capt+'}');
//                        } else {
//                          res.end('{"err":false,"errMsg":"","evaluation":' + resultevid + ',"score":0,"capt":""}');
//                        }
//                      });
//                    } else {
//                      res.end('{"err":false,"errMsg":"","evaluation":' + resultevid + ',"score":0,"capt":""}');
//                    }
//                  });
//                }
//              });
//            } else {
//              MoneyGiftModel.newMoneyGiftCode(capt, 'EV', resultevid, function(err, resultcapt){
//                if (resultcapt.affectedRows) {
//                  res.end('{"err":false,"errMsg":"","evaluation":' + resultevid + ',"score":0,"capt":'+capt+'}');
//                } else {
//                  res.end('{"err":false,"errMsg":"","evaluation":' + resultevid + ',"score":0,"capt":""}');
//                }
//              });
//              //res.end('{"err":false,"errMsg":"","evaluation":' + result.insertId + ',"score":0}');
//            }
//          });

	//明细列表
	router.get('/item/List/', function(req, res) {
		evaluationModel.getevaluationitemCount(req.query.user, req.query.senduser,req.query.ID,
		function(err, resultCount) {
			console.log('resultCount='+JSON.stringify(resultCount))
			if (!err) {
				evaluationModel.getevaluationitem(req.query.rowCount, req.query.pageIndex,
					req.query.user, req.query.senduser, req.query.ID,
					function(err, result) {
						if (!err) {
							res.end('{"err":false,"errMsg":"","totalRows":' +
								resultCount[0].totalRows +
								',"rowCount":' + result.length +
								',"rows":' + JSON.stringify(result) + '}');
						}
					});
			} else {
				res.end('{"err":true,"errMsg":"操作异常。"}');
			}
		});
	});

	router.put('/:evaluation/', function(req, res) {
		evaluationModel.editevaluation(req.params.evaluation, req.body.user,  req.body.anonymous, 
			req.body.ServicesResult, req.body.PriceResult, req.body.Remark,  function(err, result) {
			console.log(JSON.stringify(result));
			//console.log('affectedRows='+result.affectedRows);
			if (!err) {
				res.end('{"err":false,"errMsg":""}');
			} else {
				res.end('{"err":true,"errMsg":"评价失败。"}');
			}
		});
	});

};